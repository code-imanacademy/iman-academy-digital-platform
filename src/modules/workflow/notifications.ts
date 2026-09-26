// Author: M Azim Abdul Majeed | Assisted-by: Claude Code | Created: 2026-09-26T19:00Z | Version: 1
// Workflow notifications and work queues (F-026, AC-036, AC-033; D-025). When an item enters
// review, every active person who may review it on its site gets an email; when a reviewer returns
// it with a comment, the person who submitted it does. Both are enqueued in the transition's own
// transaction, so a refused or failed step notifies nobody. The work queue is read from the
// workflow state and history, so it can never disagree with them. Reminders use the configured
// delay (notifications.review-reminder-hours, F-023); none are sent while it is empty.
import { createLocalReq, type CollectionSlug, type Payload, type PayloadRequest } from 'payload'

import { can, type PrincipalLike } from '../access/policy'
import { getConfig } from '../config/service'
import { enqueueEmail } from '../notify/outbox'
import { getEnv } from '../system/env'
import type { WorkflowDefinition } from './engine'
import { WORKFLOW_OF } from './service'

type Id = number | string

interface HistoryRow {
  id: Id
  occurredAt: string
  from: string
  to: string
  actor?: Id | { id: Id } | null
  comment?: string | null
}

interface StaffRow extends PrincipalLike {
  id: number
  email: string
}

const idOf = (v: unknown): Id | null =>
  v == null ? null : typeof v === 'object' ? ((v as { id?: Id }).id ?? null) : (v as Id)

const phaseOf = (def: WorkflowDefinition, state: string) =>
  def.states.find((s) => s.key === state)?.phase

/** The event that put the item into its current review round: the last entry into review. */
export function reviewEntry(
  def: WorkflowDefinition,
  history: HistoryRow[],
): HistoryRow | undefined {
  return [...history]
    .reverse()
    .find((e) => phaseOf(def, e.to) === 'review' && phaseOf(def, e.from) !== 'review')
}

export const adminLink = (collection: string, id: Id) =>
  `${getEnv().SITE_URL_MAIN.replace(/\/$/, '')}/admin/collections/${collection}/${id}`

/** Active staff who hold the permission for the site (R-005: by role, never by name). */
export async function staffWith(
  payload: Payload,
  permission: string,
  site: Id | null,
  req?: PayloadRequest,
): Promise<StaffRow[]> {
  const found = await payload.find({
    collection: 'users',
    where: { status: { equals: 'active' } },
    depth: 1,
    pagination: false,
    overrideAccess: true,
    ...(req ? { req } : {}),
  })
  return (found.docs as unknown as StaffRow[]).filter((u) => can(u, permission, { site }))
}

/** Called by applyTransition after it records a step, in the same transaction. */
export async function notifyTransition(
  req: PayloadRequest,
  input: {
    collection: CollectionSlug
    id: Id
    title: string
    site: Id | null
    def: WorkflowDefinition
    from: string
    to: string
    eventId: Id
    actor: Id | null
    comment: string | null
    /** The history before this step. */
    history: HistoryRow[]
  },
): Promise<void> {
  const { def, from, to } = input
  const link = adminLink(input.collection, input.id)
  if (phaseOf(def, to) === 'review' && phaseOf(def, from) !== 'review') {
    for (const reviewer of await staffWith(req.payload, 'cms.content.review', input.site, req)) {
      if (String(reviewer.id) === String(input.actor)) continue
      await enqueueEmail(req, {
        to: reviewer.email,
        template: 'workflow.review-requested',
        data: { title: input.title, link },
        idempotencyKey: `workflow.review-requested:${input.collection}:${input.id}:${input.eventId}:${reviewer.id}`,
      })
    }
  }
  const returned = phaseOf(def, from) === 'review' && phaseOf(def, to) === 'draft'
  if (returned && input.comment) {
    const submitter = idOf(reviewEntry(def, input.history)?.actor)
    if (submitter == null || String(submitter) === String(input.actor)) return
    const author = (await staffWith(req.payload, 'cms.content.edit', input.site, req)).find(
      (u) => String(u.id) === String(submitter),
    )
    if (!author) return
    await enqueueEmail(req, {
      to: author.email,
      template: 'workflow.returned',
      data: { title: input.title, link, comment: input.comment },
      idempotencyKey: `workflow.returned:${input.collection}:${input.id}:${input.eventId}`,
    })
  }
}

interface QueueItem {
  collection: string
  id: Id
  title: string
  site: Id | null
  since: string
  comment?: string
}

async function historyOf(payload: Payload, collection: string, id: Id): Promise<HistoryRow[]> {
  const found = await payload.find({
    collection: 'workflow-events',
    where: {
      and: [{ collectionSlug: { equals: collection } }, { documentId: { equals: String(id) } }],
    },
    sort: 'occurredAt',
    depth: 0,
    pagination: false,
    overrideAccess: true,
  })
  return found.docs as unknown as HistoryRow[]
}

async function definitionOf(payload: Payload, key: string): Promise<WorkflowDefinition> {
  const found = await payload.find({
    collection: 'workflows',
    where: { key: { equals: key } },
    limit: 1,
    depth: 0,
    overrideAccess: true,
  })
  return found.docs[0] as unknown as WorkflowDefinition
}

/** Every item in a review state, with its definition and history. */
async function itemsInReview(payload: Payload) {
  const out: Array<{
    collection: CollectionSlug
    def: WorkflowDefinition
    item: { id: Id; title?: string; site?: unknown; workflowState?: string }
    history: HistoryRow[]
  }> = []
  for (const [collection, workflow] of Object.entries(WORKFLOW_OF)) {
    const def = await definitionOf(payload, workflow!)
    if (!def) continue
    const found = await payload.find({
      collection: collection as CollectionSlug,
      draft: true,
      depth: 0,
      pagination: false,
      overrideAccess: true,
    })
    for (const item of found.docs as unknown as Array<{ id: Id; workflowState?: string }>) {
      out.push({
        collection: collection as CollectionSlug,
        def,
        item,
        history: await historyOf(payload, collection, item.id),
      })
    }
  }
  return out
}

/**
 * The person's work queue (F-026, AC-036, AC-033): drafts waiting for their review on the sites
 * they review, except their own submissions; and their own submissions returned with a comment
 * and not yet resubmitted.
 */
export async function workQueue(
  payload: Payload,
  user: StaffRow,
): Promise<{ toReview: QueueItem[]; returned: QueueItem[] }> {
  const toReview: QueueItem[] = []
  const returned: QueueItem[] = []
  for (const { collection, def, item, history } of await itemsInReview(payload)) {
    const state = item.workflowState ?? 'draft'
    const site = idOf(item.site)
    const base = { collection, id: item.id, title: item.title ?? '(untitled)', site }
    if (phaseOf(def, state) === 'review') {
      const entry = reviewEntry(def, history)
      const approvedByMe = history.some(
        (e) =>
          entry &&
          e.occurredAt >= entry.occurredAt &&
          phaseOf(def, e.from) === 'review' &&
          String(idOf(e.actor)) === String(user.id),
      )
      if (
        can(user, 'cms.content.review', { site }) &&
        String(idOf(entry?.actor)) !== String(user.id) &&
        !approvedByMe
      ) {
        toReview.push({ ...base, since: entry?.occurredAt ?? '' })
      }
    } else if (phaseOf(def, state) === 'draft') {
      const last = history.at(-1)
      if (last && phaseOf(def, last.from) === 'review' && last.comment) {
        const submitter = idOf(reviewEntry(def, history)?.actor)
        if (String(submitter) === String(user.id)) {
          returned.push({ ...base, since: last.occurredAt, comment: last.comment })
        }
      }
    }
  }
  return { toReview, returned }
}

/** Sends one reminder per reviewer per review round once the configured delay has passed. */
export async function remindWaitingReviews(payload: Payload, now = new Date()): Promise<number> {
  const hours = await getConfig(payload, 'notifications.review-reminder-hours')
  if (hours == null) return 0
  const req = await createLocalReq({}, payload)
  let queued = 0
  for (const { collection, def, item, history } of await itemsInReview(payload)) {
    if (phaseOf(def, item.workflowState ?? 'draft') !== 'review') continue
    const entry = reviewEntry(def, history)
    if (!entry || now.getTime() - new Date(entry.occurredAt).getTime() < hours * 3_600_000) continue
    const site = idOf(item.site)
    for (const reviewer of await staffWith(payload, 'cms.content.review', site)) {
      if (String(reviewer.id) === String(idOf(entry.actor))) continue
      const acted = history.some(
        (e) => e.occurredAt >= entry.occurredAt && String(idOf(e.actor)) === String(reviewer.id),
      )
      if (acted) continue
      const added = await enqueueEmail(req, {
        to: reviewer.email,
        template: 'workflow.review-reminder',
        data: { title: item.title ?? '(untitled)', link: adminLink(collection, item.id), hours },
        idempotencyKey: `workflow.review-reminder:${collection}:${item.id}:${entry.id}:${reviewer.id}`,
      })
      if (added) queued++
    }
  }
  return queued
}
