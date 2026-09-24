// Author: M Azim Abdul Majeed | Assisted-by: Claude Code | Created: 2026-09-24T14:50Z | Version: 1
// The workflow engine (F-024, D-019): which transitions a person may take on an item, and where each
// leads. Pure, so every rule is tested without a database. Definitions are data (states,
// transitions, the permission each needs, how many reviews), so they change without a deployment
// (R-084, AC-034). Permissions attach to roles, never to a person (R-005). Content reaches a
// published state only with the reviews its definition requires at that moment (R-046).
import { can, type PrincipalLike } from '../access/policy'

export type Phase = 'draft' | 'review' | 'approved' | 'published' | 'archived'

export interface WorkflowState {
  key: string
  label: string
  /** What the state means to the platform. A published phase makes the content public. */
  phase: Phase
}

export interface WorkflowTransition {
  key: string
  label: string
  from: string[]
  to: string
  /** The permission code a person needs, on the item's site. */
  permission: string
  /** An approval: counted towards the required reviews; moves on only when enough are in. */
  approval?: boolean
  requiresComment?: boolean
}

export interface WorkflowDefinition {
  key: string
  states: WorkflowState[]
  transitions: WorkflowTransition[]
  requiredApprovals: number
  /** When on, a person who approved this round cannot also publish it (AC-028). */
  separateReviewerAndPublisher: boolean
}

export interface HistoryEvent {
  transition: string
  from: string
  to: string
  actor: number | string | null
}

export type Actor = PrincipalLike & { id: number | string }

export type Refusal =
  | 'unknown-transition'
  | 'unknown-state'
  | 'not-from-this-state'
  | 'not-permitted'
  | 'comment-required'
  | 'own-submission'
  | 'already-approved'
  | 'approvals-missing'
  | 'reviewer-cannot-publish'

export type Decision =
  | { allowed: true; to: string; approval: boolean; approvalsAfter: number }
  | { allowed: false; reason: Refusal }

const same = (a: unknown, b: unknown) => a != null && b != null && String(a) === String(b)

function phaseOf(def: WorkflowDefinition, state: string): Phase | undefined {
  return def.states.find((s) => s.key === state)?.phase
}

/**
 * The current review round: the events since the item last entered a review state from outside
 * one. Approvals from earlier rounds never count, because the content has changed since.
 */
export function currentRound(def: WorkflowDefinition, history: HistoryEvent[]) {
  let start = history.length
  for (let i = history.length - 1; i >= 0; i--) {
    const e = history[i]!
    if (phaseOf(def, e.to) === 'review' && phaseOf(def, e.from) !== 'review') {
      start = i
      break
    }
  }
  const round = history.slice(start)
  const submitter = round[0]?.actor ?? null
  const approvers = new Set<string>()
  for (const e of round) {
    const t = def.transitions.find((x) => x.key === e.transition)
    if (t?.approval && e.actor != null) approvers.add(String(e.actor))
  }
  return { submitter, approvers }
}

export function decide(
  def: WorkflowDefinition,
  input: {
    state: string
    transition: string
    actor: Actor
    site?: number | string | null
    history: HistoryEvent[]
    comment?: string | null
  },
): Decision {
  const { state, actor, site, history } = input
  const t = def.transitions.find((x) => x.key === input.transition)
  if (!t) return { allowed: false, reason: 'unknown-transition' }
  if (!phaseOf(def, state) || !phaseOf(def, t.to))
    return { allowed: false, reason: 'unknown-state' }
  if (!t.from.includes(state)) return { allowed: false, reason: 'not-from-this-state' }
  if (!can(actor, t.permission, { site })) return { allowed: false, reason: 'not-permitted' }
  if (t.requiresComment && !input.comment?.trim())
    return { allowed: false, reason: 'comment-required' }

  const round = currentRound(def, history)
  const required = Math.max(0, def.requiredApprovals)

  if (t.approval) {
    if (same(round.submitter, actor.id)) return { allowed: false, reason: 'own-submission' }
    if (round.approvers.has(String(actor.id))) return { allowed: false, reason: 'already-approved' }
    const approvalsAfter = round.approvers.size + 1
    // Not enough reviews yet: the approval is recorded and the item stays where it is (AC-032).
    return {
      allowed: true,
      to: approvalsAfter >= required ? t.to : state,
      approval: true,
      approvalsAfter,
    }
  }

  if (phaseOf(def, t.to) === 'published' || phaseOf(def, t.to) === 'approved') {
    if (round.approvers.size < required) return { allowed: false, reason: 'approvals-missing' }
    if (
      phaseOf(def, t.to) === 'published' &&
      def.separateReviewerAndPublisher &&
      round.approvers.has(String(actor.id))
    ) {
      return { allowed: false, reason: 'reviewer-cannot-publish' }
    }
  }
  return { allowed: true, to: t.to, approval: false, approvalsAfter: round.approvers.size }
}

/** The transitions this person could take now, for the workflow panel. */
export function availableTransitions(
  def: WorkflowDefinition,
  input: { state: string; actor: Actor; site?: number | string | null; history: HistoryEvent[] },
) {
  return def.transitions
    .filter((t) => t.from.includes(input.state))
    .map((t) => ({
      transition: t,
      decision: decide(def, {
        ...input,
        transition: t.key,
        comment: t.requiresComment ? 'x' : null,
      }),
    }))
    .filter((x) => x.decision.allowed)
    .map((x) => x.transition)
}

/** Items whose state the definition no longer has, for an administrator to move (AC-034). */
export function isOrphaned(def: WorkflowDefinition, state: string): boolean {
  return !phaseOf(def, state)
}

export const REFUSAL_MESSAGES: Record<Refusal, string> = {
  'unknown-transition': 'That step does not exist in this workflow.',
  'unknown-state':
    'This item is in a state the workflow no longer has. Ask an administrator to move it.',
  'not-from-this-state': 'That step is not available from the current state.',
  'not-permitted': 'Your roles do not allow that step for this site.',
  'comment-required': 'Add a comment explaining what needs to change.',
  'own-submission': 'You submitted this item, so someone else must review it.',
  'already-approved': 'You have already approved this item in this review round.',
  'approvals-missing': 'This item does not yet have the reviews the workflow requires.',
  'reviewer-cannot-publish': 'You reviewed this item, so someone else must publish it.',
}

/** The default editorial workflow (A-004): one review, return with a comment, then publish. */
export const DEFAULT_EDITORIAL_WORKFLOW: WorkflowDefinition = {
  key: 'editorial',
  requiredApprovals: 1,
  separateReviewerAndPublisher: false,
  states: [
    { key: 'draft', label: 'Draft', phase: 'draft' },
    { key: 'review', label: 'In review', phase: 'review' },
    { key: 'approved', label: 'Approved', phase: 'approved' },
    { key: 'published', label: 'Published', phase: 'published' },
    { key: 'archived', label: 'Archived', phase: 'archived' },
  ],
  transitions: [
    {
      key: 'submit',
      label: 'Submit for review',
      from: ['draft'],
      to: 'review',
      permission: 'cms.content.edit',
    },
    {
      key: 'approve',
      label: 'Approve',
      from: ['review'],
      to: 'approved',
      permission: 'cms.content.review',
      approval: true,
    },
    {
      key: 'return',
      label: 'Return with comments',
      from: ['review', 'approved'],
      to: 'draft',
      permission: 'cms.content.review',
      requiresComment: true,
    },
    {
      key: 'publish',
      label: 'Publish',
      from: ['approved'],
      to: 'published',
      permission: 'cms.content.publish',
    },
    {
      key: 'unpublish',
      label: 'Unpublish',
      from: ['published'],
      to: 'draft',
      permission: 'cms.content.publish',
    },
    {
      key: 'archive',
      label: 'Archive',
      from: ['draft', 'published'],
      to: 'archived',
      permission: 'cms.content.publish',
    },
    {
      key: 'restore',
      label: 'Restore to draft',
      from: ['archived'],
      to: 'draft',
      permission: 'cms.content.edit',
    },
  ],
}
