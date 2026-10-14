// Author: M Azim Abdul Majeed | Assisted-by: Claude Code | Created: 2026-09-27T09:20Z | Version: 1
// Scheduled publishing and unpublishing (F-025, R-085, AC-035; D-038, R-046, R-052, TS-009). A
// publisher sets a publish or unpublish time on an item; the worker takes the step when the time
// comes, through applyTransition and as the person who set it, so the workflow definition, the
// reviews it requires and that person's roles are checked again at that moment. Payload's own
// schedulePublish is not used: it would publish without the workflow (D-038). A step the workflow
// refuses is not retried; any other failure is retried twice with backoff (architecture section 10).
// A refused or failed run is emailed to the site's publishers and the person who set it, and listed
// in the work queue until a publisher dismisses it: never silently skipped (R-052).
import {
  APIError,
  commitTransaction,
  createLocalReq,
  initTransaction,
  killTransaction,
  type CollectionSlug,
  type Payload,
  type PayloadRequest,
} from 'payload'

import type { ScheduleStatus } from '../../collections/PublishSchedules'
import { can, type PrincipalLike } from '../access/policy'
import { recordAudit } from '../audit/audit'
import { enqueueEmail } from '../notify/outbox'
import {
  REFUSAL_MESSAGES,
  decide,
  type Actor,
  type WorkflowDefinition,
  type WorkflowTransition,
} from './engine'
import { adminLink, staffWith } from './notifications'
import {
  WORKFLOW_OF,
  applyTransition,
  assertCoversSite,
  historyOf,
  loadDefinition,
  loadItem,
  lockItem,
  publicStateOf,
  workflowOf,
} from './service'

export const SCHEDULES = 'publish-schedules'
export type Direction = 'publish' | 'unpublish'
type Id = number | string

/** Minutes to wait before each retry of a failed run; after the last, the run has failed. */
export const SCHEDULE_RETRY_MINUTES = [1, 5] as const
export const SCHEDULE_MAX_ATTEMPTS = SCHEDULE_RETRY_MINUTES.length + 1

interface ScheduleRow {
  id: Id
  collectionSlug: string
  documentId: string
  site?: Id | { id: Id } | null
  direction: Direction
  transition: string
  runAt: string
  status: ScheduleStatus
  attempts?: number | null
  outcome?: string | null
  scheduledBy?: Id | { id: Id } | null
  dismissedAt?: string | null
}

const idOf = (v: unknown): Id | null =>
  v == null ? null : typeof v === 'object' ? ((v as { id?: Id }).id ?? null) : (v as Id)

const phaseOf = (def: WorkflowDefinition, state: string) =>
  def.states.find((s) => s.key === state)?.phase

/**
 * The step a scheduled publish or unpublish takes, read from the definition. Pure. Publishing
 * starts from the given state (the working copy); unpublishing starts from a published state and
 * leads to a draft (or, failing that, any state that is not public).
 */
export function transitionFor(
  def: WorkflowDefinition,
  direction: Direction,
  from: string,
): WorkflowTransition | undefined {
  if (direction === 'publish') {
    return def.transitions.find(
      (t) => t.from.includes(from) && phaseOf(def, t.to) === 'published' && !t.approval,
    )
  }
  const down = def.transitions.filter(
    (t) =>
      t.from.some((s) => phaseOf(def, s) === 'published') && phaseOf(def, t.to) !== 'published',
  )
  return down.find((t) => phaseOf(def, t.to) === 'draft') ?? down[0]
}

/** What a run that threw means for its schedule. Pure. */
export function decideRunFailure(
  error: unknown,
  attempt: number,
  now: Date,
): { status: 'refused' | 'failed' | 'pending'; outcome: string; nextAttemptAt: string | null } {
  const status = (error as { status?: number }).status
  // A refusal by the workflow (or a missing item): trying again would give the same answer.
  if (error instanceof APIError && status != null && status >= 400 && status < 500) {
    return { status: 'refused', outcome: error.message, nextAttemptAt: null }
  }
  const name = (error as Error | undefined)?.name ?? 'Error'
  if (attempt >= SCHEDULE_MAX_ATTEMPTS) {
    return {
      status: 'failed',
      outcome: `The step failed ${attempt} times (${name}). Nothing was changed.`,
      nextAttemptAt: null,
    }
  }
  const delay = SCHEDULE_RETRY_MINUTES[attempt - 1]!
  return {
    status: 'pending',
    outcome: `Attempt ${attempt} failed (${name}); trying again.`,
    nextAttemptAt: new Date(now.getTime() + delay * 60_000).toISOString(),
  }
}

async function pendingOf(req: PayloadRequest, collection: string, id: Id) {
  const found = await req.payload.find({
    collection: SCHEDULES,
    where: {
      and: [
        { collectionSlug: { equals: collection } },
        { documentId: { equals: String(id) } },
        { status: { equals: 'pending' } },
      ],
    },
    sort: 'runAt',
    depth: 0,
    pagination: false,
    overrideAccess: true,
    req,
  })
  return found.docs as unknown as ScheduleRow[]
}

const refuse = (message: string, status = 400) => new APIError(message, status, null, true)

/** Sets a publish or unpublish time on an item. Refusals throw a message the person can act on. */
export async function scheduleStep(
  req: PayloadRequest,
  input: { collection: CollectionSlug; id: Id; direction: Direction; runAt: string; now?: Date },
): Promise<{ id: Id; runAt: string }> {
  if (!req.user) throw new APIError('Sign in first.', 401)
  const now = input.now ?? new Date()
  const runAt = new Date(input.runAt)
  if (Number.isNaN(runAt.getTime())) throw refuse('Choose a date and time.')
  if (runAt.getTime() <= now.getTime()) throw refuse('Choose a time in the future.')
  if (input.direction !== 'publish' && input.direction !== 'unpublish')
    throw refuse('A schedule either publishes or unpublishes.')

  const shouldCommit = await initTransaction(req)
  try {
    const { collection, id, direction } = input
    await lockItem(req, collection, id)
    const def = await loadDefinition(req, workflowOf(collection))
    const item = await loadItem(req, collection, id)
    const working = item.workflowState ?? 'draft'
    const publicState = await publicStateOf(req, collection, id)
    const site = idOf(item.site)
    const actor = req.user as unknown as Actor
    const history = (await historyOf(req, collection, id)).map((e) => ({
      ...e,
      actor: idOf(e.actor),
    }))
    const pending = await pendingOf(req, collection, id)
    if (pending.some((s) => s.direction === direction))
      throw refuse(`This item already has a scheduled ${direction}. Cancel it first.`)

    const t = transitionFor(def, direction, working)
    if (direction === 'publish') {
      if (!t) throw refuse('Only approved content can be scheduled to publish.')
      // The step must be allowed now; it is checked again when it runs (D-038).
      const decision = decide(def, { state: working, transition: t.key, actor, site, history })
      if (!decision.allowed) throw refuse(REFUSAL_MESSAGES[decision.reason], 403)
    } else {
      if (!t) throw refuse('This workflow has no step that unpublishes.')
      if (publicState != null) {
        const decision = decide(def, {
          state: publicState,
          transition: t.key,
          actor,
          site,
          history,
        })
        if (!decision.allowed) throw refuse(REFUSAL_MESSAGES[decision.reason], 403)
      } else {
        const publishFirst = pending.find(
          (s) => s.direction === 'publish' && new Date(s.runAt).getTime() < runAt.getTime(),
        )
        if (!publishFirst)
          throw refuse(
            'Only published content, or content scheduled to publish before that time, can be scheduled to unpublish.',
          )
        if (!can(actor, t.permission, { site }))
          throw refuse(REFUSAL_MESSAGES['not-permitted'], 403)
      }
    }

    const doc = await req.payload.create({
      collection: SCHEDULES,
      data: {
        collectionSlug: collection,
        documentId: String(id),
        site: typeof site === 'number' ? site : null,
        direction,
        transition: t.key,
        runAt: runAt.toISOString(),
        status: 'pending',
        attempts: 0,
        scheduledBy: typeof req.user.id === 'number' ? req.user.id : null,
      },
      overrideAccess: true,
      req,
    })
    await recordAudit(req, {
      action: 'workflow.schedule.set',
      subjectType: collection,
      subjectId: id,
      site,
      after: { schedule: doc.id, direction, transition: t.key, runAt: runAt.toISOString() },
    })
    if (shouldCommit) await commitTransaction(req)
    return { id: doc.id, runAt: runAt.toISOString() }
  } catch (error) {
    await killTransaction(req)
    throw error
  }
}

async function loadSchedule(req: PayloadRequest, id: Id): Promise<ScheduleRow> {
  try {
    return (await req.payload.findByID({
      collection: SCHEDULES,
      id,
      depth: 0,
      overrideAccess: true,
      req,
    })) as unknown as ScheduleRow
  } catch {
    throw refuse('That schedule does not exist.', 404)
  }
}

/** Cancels a pending schedule. Needs the permission of the step it would take, on the item's site. */
export async function cancelSchedule(req: PayloadRequest, input: { id: Id }): Promise<void> {
  if (!req.user) throw new APIError('Sign in first.', 401)
  const shouldCommit = await initTransaction(req)
  try {
    const first = await loadSchedule(req, input.id)
    // The item's lock, then a fresh read: the worker may have run it meanwhile.
    await lockItem(req, first.collectionSlug, first.documentId)
    const schedule = await loadSchedule(req, input.id)
    if (schedule.status !== 'pending') throw refuse('Only a pending schedule can be cancelled.')
    const def = await loadDefinition(req, workflowOf(schedule.collectionSlug as CollectionSlug))
    const t = def.transitions.find((x) => x.key === schedule.transition)
    const site = idOf(schedule.site)
    if (!can(req.user as unknown as Actor, t?.permission ?? 'cms.content.publish', { site }))
      throw refuse(REFUSAL_MESSAGES['not-permitted'], 403)
    await req.payload.update({
      collection: SCHEDULES,
      id: schedule.id,
      data: {
        status: 'cancelled',
        cancelledBy: typeof req.user.id === 'number' ? req.user.id : null,
      },
      overrideAccess: true,
      req,
    })
    await recordAudit(req, {
      action: 'workflow.schedule.cancel',
      subjectType: schedule.collectionSlug,
      subjectId: schedule.documentId,
      site,
      before: { schedule: schedule.id, status: 'pending', runAt: schedule.runAt },
      after: { schedule: schedule.id, status: 'cancelled' },
    })
    if (shouldCommit) await commitTransaction(req)
  } catch (error) {
    await killTransaction(req)
    throw error
  }
}

/** A publisher acknowledges a refused or failed run, which then leaves the work queue. */
export async function dismissSchedule(req: PayloadRequest, input: { id: Id }): Promise<void> {
  if (!req.user) throw new APIError('Sign in first.', 401)
  const shouldCommit = await initTransaction(req)
  try {
    const first = await loadSchedule(req, input.id)
    // The item's lock, then a fresh read, as in cancelSchedule: two dismissals never both apply.
    await lockItem(req, first.collectionSlug, first.documentId)
    const schedule = await loadSchedule(req, input.id)
    if ((schedule.status !== 'refused' && schedule.status !== 'failed') || schedule.dismissedAt)
      throw refuse('Only a refused or failed schedule that is still listed can be dismissed.')
    const site = idOf(schedule.site)
    if (!can(req.user as unknown as Actor, 'cms.content.publish', { site }))
      throw refuse(REFUSAL_MESSAGES['not-permitted'], 403)
    await req.payload.update({
      collection: SCHEDULES,
      id: schedule.id,
      data: {
        dismissedAt: new Date().toISOString(),
        dismissedBy: typeof req.user.id === 'number' ? req.user.id : null,
      },
      overrideAccess: true,
      req,
    })
    await recordAudit(req, {
      action: 'workflow.schedule.dismiss',
      subjectType: schedule.collectionSlug,
      subjectId: schedule.documentId,
      site,
      after: { schedule: schedule.id, status: schedule.status },
    })
    if (shouldCommit) await commitTransaction(req)
  } catch (error) {
    await killTransaction(req)
    throw error
  }
}

/** What the workflow panel shows: pending schedules, runs still needing attention, and whether this person may schedule. */
export async function schedulesOf(req: PayloadRequest, collection: CollectionSlug, id: Id) {
  const def = await loadDefinition(req, workflowOf(collection))
  const item = await loadItem(req, collection, id)
  const site = idOf(item.site)
  assertCoversSite(req, site)
  const found = await req.payload.find({
    collection: SCHEDULES,
    where: {
      and: [
        { collectionSlug: { equals: collection } },
        { documentId: { equals: String(id) } },
        {
          or: [
            { status: { equals: 'pending' } },
            {
              and: [{ status: { in: ['refused', 'failed'] } }, { dismissedAt: { exists: false } }],
            },
          ],
        },
      ],
    },
    sort: 'runAt',
    depth: 0,
    pagination: false,
    overrideAccess: true,
    req,
  })
  const actor = req.user as unknown as Actor
  const pending = (found.docs as unknown as ScheduleRow[]).filter((s) => s.status === 'pending')
  // Unpublish is offered only where scheduleStep would accept it (review, note 4).
  const unpublishable =
    (await publicStateOf(req, collection, id)) != null ||
    pending.some((s) => s.direction === 'publish')
  const mayTake = (direction: Direction) => {
    const t = transitionFor(def, direction, item.workflowState ?? 'draft')
    return Boolean(t && can(actor, t.permission, { site }))
  }
  return {
    canSchedulePublish: mayTake('publish'),
    canScheduleUnpublish: unpublishable && mayTake('unpublish'),
    schedules: (found.docs as unknown as ScheduleRow[]).map((s) => ({
      id: s.id,
      direction: s.direction,
      runAt: s.runAt,
      status: s.status,
      outcome: s.outcome ?? null,
    })),
  }
}

/** Refused and failed runs not yet dismissed, on the sites this person publishes for (R-052). */
export async function failedSchedulesFor(payload: Payload, user: PrincipalLike) {
  const found = await payload.find({
    collection: SCHEDULES,
    where: {
      and: [{ status: { in: ['refused', 'failed'] } }, { dismissedAt: { exists: false } }],
    },
    sort: 'runAt',
    depth: 0,
    pagination: false,
    overrideAccess: true,
  })
  const rows = (found.docs as unknown as ScheduleRow[]).filter((s) =>
    can(user, 'cms.content.publish', { site: idOf(s.site) }),
  )
  const titles = await titlesOf(payload, rows)
  return rows.map((s) => ({
    schedule: s.id,
    collection: s.collectionSlug,
    id: s.documentId,
    title: titles.get(`${s.collectionSlug}:${s.documentId}`) ?? '(untitled)',
    direction: s.direction,
    since: s.runAt,
    comment: s.outcome ?? '',
  }))
}

async function titlesOf(
  payload: Payload,
  rows: Array<{ collectionSlug: string; documentId: string }>,
) {
  const titles = new Map<string, string>()
  for (const collection of new Set(rows.map((r) => r.collectionSlug))) {
    if (!(collection in WORKFLOW_OF)) continue
    const found = await payload.find({
      collection: collection as CollectionSlug,
      where: {
        id: { in: rows.filter((r) => r.collectionSlug === collection).map((r) => r.documentId) },
      },
      draft: true,
      select: { title: true } as never,
      depth: 0,
      pagination: false,
      overrideAccess: true,
    })
    for (const d of found.docs as unknown as Array<{ id: Id; title?: string }>)
      titles.set(`${collection}:${d.id}`, d.title ?? '(untitled)')
  }
  return titles
}

interface Pool {
  connect: () => Promise<{
    query: (text: string, values?: unknown[]) => Promise<{ rows: Array<Record<string, unknown>> }>
    release: () => void
  }>
}

export type RunCounts = Record<
  'done' | 'refused' | 'failed' | 'retry' | 'skipped' | 'error',
  number
>

/**
 * Takes every due step once (the worker calls it each round). Returns counts by outcome, or null
 * when another worker holds the schedules this round. A step and its schedule's new status are
 * committed together, so a step is never taken twice or recorded without being taken.
 */
export async function runDueSchedules(
  payload: Payload,
  options: { now?: Date; limit?: number } = {},
): Promise<RunCounts | null> {
  const now = options.now ?? new Date()
  const counts: RunCounts = { done: 0, refused: 0, failed: 0, retry: 0, skipped: 0, error: 0 }
  const pool = (payload.db as unknown as { pool?: Pool }).pool
  if (!pool) throw new Error('Scheduling needs the PostgreSQL adapter.')
  const client = await pool.connect()
  try {
    const lock = await client.query('SELECT pg_try_advisory_lock(hashtext($1)) AS got', [
      'iadp-schedules',
    ])
    if (!lock.rows[0]?.got) return null
    try {
      const due = await payload.find({
        collection: SCHEDULES,
        where: {
          and: [
            { status: { equals: 'pending' } },
            { runAt: { less_than_equal: now.toISOString() } },
            {
              or: [
                { nextAttemptAt: { exists: false } },
                { nextAttemptAt: { less_than_equal: now.toISOString() } },
              ],
            },
          ],
        },
        sort: 'runAt',
        depth: 0,
        limit: options.limit ?? 50,
        overrideAccess: true,
      })
      for (const schedule of due.docs as unknown as ScheduleRow[]) {
        try {
          counts[await runOne(payload, schedule, now)]++
        } catch (error) {
          // Even recording the failure failed. The schedule stays pending and is logged by id each
          // round, and the rest of the round goes on: one bad row never holds up the others
          // (review, warning 2).
          counts.error++
          payload.logger.error(
            `workflow.schedule.error schedule=${schedule.id} direction=${schedule.direction} (${(error as Error).name})`,
          )
        }
      }
    } finally {
      await client.query('SELECT pg_advisory_unlock(hashtext($1))', ['iadp-schedules'])
    }
  } finally {
    client.release()
  }
  return counts
}

async function runOne(
  payload: Payload,
  schedule: ScheduleRow,
  now: Date,
): Promise<keyof RunCounts> {
  const attempt = (schedule.attempts ?? 0) + 1
  const lateness = Math.round((now.getTime() - new Date(schedule.runAt).getTime()) / 1000)
  const log = (outcome: string) =>
    payload.logger.info(
      `workflow.schedule.${outcome} schedule=${schedule.id} direction=${schedule.direction} attempt=${attempt} lateness_s=${lateness}`,
    )
  const schedulerId = idOf(schedule.scheduledBy)
  const scheduler =
    schedulerId == null
      ? null
      : await payload
          .findByID({ collection: 'users', id: schedulerId, depth: 1, overrideAccess: true })
          .catch(() => null)
  let failure: unknown
  if (!scheduler || (scheduler as { status?: string }).status !== 'active') {
    failure = refuse('The person who set this schedule no longer has an active account.', 403)
  } else {
    const req = await createLocalReq(
      { user: { ...scheduler, collection: 'users' } as never },
      payload,
    )
    await initTransaction(req)
    try {
      // Under the item's lock, read the schedule again: a publisher may have cancelled it since
      // this round began, and cancelSchedule takes the same lock.
      await lockItem(req, schedule.collectionSlug, schedule.documentId)
      const fresh = await loadSchedule(req, schedule.id)
      if (fresh.status !== 'pending') {
        await commitTransaction(req)
        return 'skipped'
      }
      await applyTransition(req, {
        collection: schedule.collectionSlug as CollectionSlug,
        id: schedule.documentId,
        transition: schedule.transition,
        comment: `Scheduled ${schedule.direction}, set for ${schedule.runAt}.`,
      })
      await payload.update({
        collection: SCHEDULES,
        id: schedule.id,
        data: {
          status: 'done',
          attempts: attempt,
          completedAt: new Date().toISOString(),
          outcome: null,
          nextAttemptAt: null,
        },
        overrideAccess: true,
        req,
      })
      await recordAudit(req, {
        action: 'workflow.schedule.done',
        subjectType: schedule.collectionSlug,
        subjectId: schedule.documentId,
        site: idOf(schedule.site),
        after: { schedule: schedule.id, direction: schedule.direction, runAt: schedule.runAt },
      })
      await commitTransaction(req)
      log('done')
      return 'done'
    } catch (error) {
      await killTransaction(req)
      failure = error
    }
  }

  const result = decideRunFailure(failure, attempt, now)
  const req = await createLocalReq({}, payload)
  await initTransaction(req)
  try {
    await payload.update({
      collection: SCHEDULES,
      id: schedule.id,
      data: {
        status: result.status,
        attempts: attempt,
        outcome: result.outcome,
        nextAttemptAt: result.nextAttemptAt,
      },
      overrideAccess: true,
      req,
    })
    if (result.status !== 'pending') {
      await recordAudit(req, {
        action: `workflow.schedule.${result.status}`,
        subjectType: schedule.collectionSlug,
        subjectId: schedule.documentId,
        site: idOf(schedule.site),
        after: { schedule: schedule.id, direction: schedule.direction, outcome: result.outcome },
      })
      await notifyFailure(
        req,
        schedule,
        result.outcome,
        scheduler as { id: Id; email?: string; status?: string } | null,
      )
    }
    await commitTransaction(req)
  } catch (error) {
    await killTransaction(req)
    throw error
  }
  const outcome = result.status === 'pending' ? 'retry' : result.status
  log(outcome === 'refused' ? 'refused_by_workflow' : outcome)
  return outcome
}

/** Emails the site's publishers and the person who set the schedule (R-052, TS-009). */
async function notifyFailure(
  req: PayloadRequest,
  schedule: ScheduleRow,
  reason: string,
  scheduler: { id: Id; email?: string; status?: string } | null,
) {
  const site = idOf(schedule.site)
  const recipients = new Map<string, string>()
  for (const p of await staffWith(req.payload, 'cms.content.publish', site, req))
    recipients.set(String(p.id), p.email)
  if (scheduler?.email && scheduler.status === 'active')
    recipients.set(String(scheduler.id), scheduler.email)
  const titles = await titlesOf(req.payload, [schedule])
  const title = titles.get(`${schedule.collectionSlug}:${schedule.documentId}`) ?? '(untitled)'
  for (const [userId, email] of recipients) {
    await enqueueEmail(req, {
      to: email,
      template: 'workflow.schedule-failed',
      data: {
        title,
        link: adminLink(schedule.collectionSlug, schedule.documentId),
        direction: schedule.direction,
        runAt: schedule.runAt,
        reason,
      },
      idempotencyKey: `workflow.schedule-failed:${schedule.id}:${userId}`,
    })
  }
}
