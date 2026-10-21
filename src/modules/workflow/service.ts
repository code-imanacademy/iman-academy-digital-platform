// Author: M Azim Abdul Majeed | Assisted-by: Claude Code | Created: 2026-09-24T15:05Z | Version: 7 (2026-10-15: testimonials follow the editorial workflow, F-015)
// The workflow service (F-024, D-019): the only code that moves content between workflow states and
// the only code that publishes (R-046). Each step is decided by the engine against the definition
// in force now, then recorded in the workflow history and the audit log, and applied to the item,
// all in the request's transaction.
import {
  APIError,
  commitTransaction,
  initTransaction,
  killTransaction,
  type CollectionSlug,
  type PayloadRequest,
} from 'payload'

import { sql } from '@payloadcms/db-postgres'

import { can } from '../access/policy'
import { recordAudit } from '../audit/audit'
import { notifyTransition } from './notifications'
import {
  DEFAULT_EDITORIAL_WORKFLOW,
  REFUSAL_MESSAGES,
  availableTransitions,
  decide,
  isOrphaned,
  type Actor,
  type HistoryEvent,
  type Phase,
  type WorkflowDefinition,
} from './engine'

/** Which workflow each workflow-managed collection follows. */
export const WORKFLOW_OF: Partial<Record<CollectionSlug, string>> = {
  pages: 'editorial',
  stories: 'editorial',
  people: 'editorial',
  testimonials: 'editorial',
  documents: 'editorial',
  events: 'editorial',
  publications: 'editorial',
  funds: 'editorial',
  products: 'editorial',
}

/** Set on the request context by this service, and only by it, when it changes an item. */
export const WORKFLOW_CONTEXT = 'iadpWorkflowTransition'

const idOf = (v: unknown) =>
  v == null
    ? null
    : typeof v === 'object'
      ? ((v as { id?: number | string }).id ?? null)
      : (v as number | string)

export async function ensureWorkflowDefaults(req: PayloadRequest): Promise<void> {
  const found = await req.payload.find({
    collection: 'workflows',
    where: { key: { equals: DEFAULT_EDITORIAL_WORKFLOW.key } },
    limit: 1,
    overrideAccess: true,
    req,
  })
  if (found.docs.length) return
  await req.payload.create({
    collection: 'workflows',
    data: { ...DEFAULT_EDITORIAL_WORKFLOW, name: 'Editorial (default)' } as never,
    overrideAccess: true,
    req,
  })
}

export async function loadDefinition(
  req: PayloadRequest,
  key: string,
): Promise<WorkflowDefinition> {
  const found = await req.payload.find({
    collection: 'workflows',
    where: { key: { equals: key } },
    limit: 1,
    depth: 0,
    overrideAccess: true,
    req,
  })
  const doc = found.docs[0]
  if (!doc) throw new APIError(`The workflow "${key}" is not configured.`, 500)
  return {
    key: doc.key,
    requiredApprovals: doc.requiredApprovals ?? 1,
    separateReviewerAndPublisher: Boolean(doc.separateReviewerAndPublisher),
    states: (doc.states ?? []).map((s) => ({
      key: s.key,
      label: s.label,
      phase: s.phase as Phase,
    })),
    transitions: (doc.transitions ?? []).map((t) => ({
      key: t.key,
      label: t.label,
      from: t.from ?? [],
      to: t.to,
      permission: t.permission,
      approval: Boolean(t.approval),
      requiresComment: Boolean(t.requiresComment),
    })),
  }
}

export async function historyOf(req: PayloadRequest, collection: string, id: number | string) {
  const found = await req.payload.find({
    collection: 'workflow-events',
    where: {
      and: [{ collectionSlug: { equals: collection } }, { documentId: { equals: String(id) } }],
    },
    sort: 'occurredAt',
    depth: 0,
    pagination: false,
    overrideAccess: true,
    req,
  })
  return found.docs
}

export function workflowOf(collection: CollectionSlug): string {
  const key = WORKFLOW_OF[collection]
  if (!key) throw new APIError(`"${collection}" does not follow a workflow.`, 400)
  return key
}

export async function loadItem(
  req: PayloadRequest,
  collection: CollectionSlug,
  id: number | string,
) {
  // The latest draft, which is what the workflow moves. Access was checked by the caller.
  return (await req.payload.findByID({
    collection,
    id,
    draft: true,
    depth: 0,
    overrideAccess: true,
    req,
  })) as unknown as Record<string, unknown> & {
    id: number | string
    workflowState?: string
    site?: unknown
  }
}

/**
 * The workflow state of the version the public sees, or null when nothing is public. It differs from
 * the working copy's state once a published item is edited: the edit returns the working copy to
 * draft while the published version stays public.
 */
export async function publicStateOf(
  req: PayloadRequest,
  collection: CollectionSlug,
  id: number | string,
) {
  const main = (await req.payload.findByID({
    collection,
    id,
    draft: false,
    depth: 0,
    overrideAccess: true,
    req,
  })) as unknown as { _status?: string; workflowState?: string }
  return main._status === 'published' ? (main.workflowState ?? null) : null
}

/**
 * The state a step starts from. While a version is public, a step that takes the item off the public
 * site (unpublish, archive) acts on that public version, even after the item was edited: otherwise
 * the edit, which returns the working copy to draft, would make unpublishing impossible, and
 * archiving the draft would leave the public version live (F-025 finding in F-024). Every other step
 * acts on the working copy.
 */
export function stateForStep(
  def: WorkflowDefinition,
  transition: string,
  working: string,
  publicState: string | null,
): string {
  const t = def.transitions.find((x) => x.key === transition)
  if (!t || publicState == null) return working
  const phase = (key: string) => def.states.find((s) => s.key === key)?.phase
  const takesDown =
    t.from.includes(publicState) &&
    phase(publicState) === 'published' &&
    phase(t.to) !== 'published'
  return takesDown ? publicState : working
}

/**
 * Serialises changes to one item inside the request's transaction: workflow steps and content edits
 * of the same item take turns, so neither overwrites the other (review warning 3). Held until the
 * transaction ends. It uses the request's transaction session from @payloadcms/drizzle 3.89
 * (payload.db.sessions, an adapter internal): re-check it on every Payload upgrade (A-046).
 */
export async function lockItem(req: PayloadRequest, collection: string, id: number | string) {
  const adapter = req.payload.db as unknown as {
    sessions?: Record<string, { db: { execute: (q: unknown) => Promise<unknown> } }>
  }
  const tx = req.transactionID instanceof Promise ? await req.transactionID : req.transactionID
  const session = tx != null ? adapter.sessions?.[String(tx)] : undefined
  if (!session) throw new Error('The item lock needs the request transaction.')
  await session.db.execute(sql`SELECT pg_advisory_xact_lock(hashtext(${`${collection}:${id}`}))`)
}

const CONTENT_PERMISSIONS = [
  'cms.content.create',
  'cms.content.edit',
  'cms.content.review',
  'cms.content.publish',
]

/**
 * Refuses a person whose content roles do not cover the item's site. Reading a published page is
 * open to everyone, so it is not enough to see its workflow history or schedules (R-042; F-025
 * review, warning 1).
 */
export function assertCoversSite(req: PayloadRequest, site: number | string | null): void {
  const actor = req.user as unknown as Actor | null
  if (!actor || !CONTENT_PERMISSIONS.some((p) => can(actor, p, { site })))
    throw new APIError('Your roles do not cover this site.', 403, null, true)
}

/** What the workflow panel shows: the state, the steps this person may take, and the history. */
export async function workflowStatus(
  req: PayloadRequest,
  collection: CollectionSlug,
  id: number | string,
) {
  const def = await loadDefinition(req, workflowOf(collection))
  const item = await loadItem(req, collection, id)
  assertCoversSite(req, idOf(item.site))
  const events = await historyOf(req, collection, id)
  const state = item.workflowState ?? 'draft'
  const publicState = await publicStateOf(req, collection, id)
  const history: HistoryEvent[] = events.map((e) => ({ ...e, actor: idOf(e.actor) }))
  const input = { actor: req.user as unknown as Actor, site: idOf(item.site), history }
  const steps = availableTransitions(def, { ...input, state })
  // Steps that take the public version down stay offered after an edit (stateForStep).
  if (publicState != null && publicState !== state) {
    for (const t of availableTransitions(def, { ...input, state: publicState })) {
      if (stateForStep(def, t.key, state, publicState) !== publicState) continue
      if (!steps.some((s) => s.key === t.key)) steps.push(t)
    }
  }
  return {
    state,
    stateLabel: def.states.find((s) => s.key === state)?.label ?? state,
    isPublic: publicState != null,
    orphaned: isOrphaned(def, state),
    requiredApprovals: def.requiredApprovals,
    transitions: steps.map((t) => ({
      key: t.key,
      label: t.label,
      requiresComment: Boolean(t.requiresComment),
    })),
    history: events.map((e) => ({
      occurredAt: e.occurredAt,
      transition: e.transition,
      from: e.from,
      to: e.to,
      actor: idOf(e.actor),
      comment: e.comment ?? null,
    })),
  }
}

/** Takes one workflow step. Refused steps throw with a message the person can act on. */
export async function applyTransition(
  req: PayloadRequest,
  input: {
    collection: CollectionSlug
    id: number | string
    transition: string
    comment?: string | null
  },
): Promise<{ state: string }> {
  if (!req.user) throw new APIError('Sign in first.', 401)
  const shouldCommit = await initTransaction(req)
  try {
    const { collection, id } = input
    await lockItem(req, collection, id)
    const def = await loadDefinition(req, workflowOf(collection))
    const item = await loadItem(req, collection, id)
    const events = await historyOf(req, collection, id)
    const state = stateForStep(
      def,
      input.transition,
      item.workflowState ?? 'draft',
      await publicStateOf(req, collection, id),
    )
    const site = idOf(item.site)
    const decision = decide(def, {
      state,
      transition: input.transition,
      actor: req.user as unknown as Actor,
      site,
      history: events.map((e) => ({ ...e, actor: idOf(e.actor) })),
      comment: input.comment ?? null,
    })
    if (!decision.allowed) throw new APIError(REFUSAL_MESSAGES[decision.reason], 403, null, true)

    const event = await req.payload.create({
      collection: 'workflow-events',
      data: {
        occurredAt: new Date().toISOString(),
        collectionSlug: collection,
        documentId: String(id),
        site: typeof site === 'number' ? site : null,
        workflow: def.key,
        transition: input.transition,
        from: state,
        to: decision.to,
        actor: typeof req.user.id === 'number' ? req.user.id : null,
        comment: input.comment?.trim() || null,
      },
      overrideAccess: true,
      req,
    })
    await recordAudit(req, {
      action: `workflow.${input.transition}`,
      subjectType: collection,
      subjectId: id,
      site,
      before: { workflowState: state },
      after: { workflowState: decision.to },
    })
    // Reviewers and the author hear about the step in the same transaction (F-026, AC-036).
    await notifyTransition(req, {
      collection,
      id,
      title: String((item as { title?: unknown }).title ?? '(untitled)'),
      site,
      def,
      from: state,
      to: decision.to,
      eventId: event.id,
      actor: idOf(req.user),
      comment: input.comment?.trim() || null,
      history: events as never,
    })

    if (decision.to !== state) {
      const phaseOf = (key: string) => def.states.find((s) => s.key === key)?.phase
      const toPhase = phaseOf(decision.to)
      const wasPublic = phaseOf(state) === 'published'
      const { id: _id, createdAt: _c, updatedAt: _u, ...content } = item
      if (toPhase === 'published') {
        // Publish the latest draft's content, not the last saved main record.
        await req.payload.update({
          collection,
          id,
          data: { ...content, workflowState: decision.to, _status: 'published' } as never,
          context: { [WORKFLOW_CONTEXT]: true },
          overrideAccess: true,
          req,
        })
      } else if (wasPublic) {
        // Unpublish or archive: the item leaves the public site.
        await req.payload.update({
          collection,
          id,
          data: { ...content, workflowState: decision.to, _status: 'draft' } as never,
          context: { [WORKFLOW_CONTEXT]: true },
          overrideAccess: true,
          req,
        })
      } else {
        await req.payload.update({
          collection,
          id,
          data: { workflowState: decision.to } as never,
          draft: true,
          context: { [WORKFLOW_CONTEXT]: true },
          overrideAccess: true,
          req,
        })
      }
    }
    if (shouldCommit) await commitTransaction(req)
    return { state: decision.to }
  } catch (error) {
    await killTransaction(req)
    throw error
  }
}
