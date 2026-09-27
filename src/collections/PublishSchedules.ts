// Author: M Azim Abdul Majeed | Assisted-by: Claude Code | Created: 2026-09-27T09:10Z | Version: 1
// Scheduled workflow steps (F-025, D-038, R-085, R-052): a publish or unpublish that a publisher set
// for a later time, and what became of it. Written only by src/modules/workflow/schedule.ts, never
// through the API. Each change of a schedule (set, cancelled, done, refused, failed, dismissed) is
// also an audit event, so the history survives even though a schedule's status moves on. Readable by
// the people whose content roles cover the item's site, like the workflow history (R-042).
import type { Access, CollectionConfig, PayloadRequest, Where } from 'payload'

import { never, userOf } from '../modules/access/payload-access'
import { sitesFor } from '../modules/access/policy'
import { cancelSchedule, dismissSchedule } from '../modules/workflow/schedule'

const CONTENT = [
  'cms.content.create',
  'cms.content.edit',
  'cms.content.review',
  'cms.content.publish',
]

const read: Access = ({ req }) => {
  const user = userOf(req)
  const sites = new Set<number | string>()
  for (const permission of CONTENT) {
    const reach = sitesFor(user, permission)
    if (reach === 'all') return true
    reach.forEach((s) => sites.add(s))
  }
  return sites.size ? ({ site: { in: [...sites] } } as Where) : false
}

/** Runs a schedule action for the signed-in person; refusals come back with their message. */
async function act(
  req: PayloadRequest,
  action: (req: PayloadRequest, input: { id: string }) => Promise<void>,
) {
  if (!req.user) return Response.json({ error: 'Sign in first.' }, { status: 401 })
  try {
    await action(req, { id: req.routeParams?.id as string })
    return Response.json({ ok: true })
  } catch (error) {
    const status = (error as { status?: number }).status ?? 500
    const message = status < 500 ? (error as Error).message : 'Something went wrong.'
    return Response.json({ error: message }, { status })
  }
}

export const SCHEDULE_STATUSES = ['pending', 'done', 'refused', 'failed', 'cancelled'] as const
export type ScheduleStatus = (typeof SCHEDULE_STATUSES)[number]

export const PublishSchedules: CollectionConfig = {
  slug: 'publish-schedules',
  admin: {
    useAsTitle: 'transition',
    defaultColumns: ['runAt', 'collectionSlug', 'documentId', 'direction', 'status'],
    description:
      'Scheduled publish and unpublish steps. Set and cancelled in the workflow panel of each item.',
  },
  access: { read, create: never, update: never, delete: never },
  endpoints: [
    { path: '/:id/cancel', method: 'post', handler: (req) => act(req, cancelSchedule) },
    { path: '/:id/dismiss', method: 'post', handler: (req) => act(req, dismissSchedule) },
  ],
  defaultSort: '-runAt',
  fields: [
    { name: 'collectionSlug', type: 'text', required: true, admin: { readOnly: true } },
    { name: 'documentId', type: 'text', required: true, index: true, admin: { readOnly: true } },
    { name: 'site', type: 'relationship', relationTo: 'sites', admin: { readOnly: true } },
    {
      name: 'direction',
      type: 'select',
      required: true,
      options: ['publish', 'unpublish'],
      admin: { readOnly: true },
    },
    { name: 'transition', type: 'text', required: true, admin: { readOnly: true } },
    { name: 'runAt', type: 'date', required: true, index: true, admin: { readOnly: true } },
    {
      name: 'status',
      type: 'select',
      required: true,
      index: true,
      defaultValue: 'pending',
      options: [...SCHEDULE_STATUSES],
      admin: { readOnly: true },
    },
    { name: 'attempts', type: 'number', defaultValue: 0, admin: { readOnly: true } },
    { name: 'nextAttemptAt', type: 'date', admin: { readOnly: true } },
    {
      name: 'outcome',
      type: 'text',
      admin: { readOnly: true, description: 'Why a run was refused or failed. No personal data.' },
    },
    { name: 'scheduledBy', type: 'relationship', relationTo: 'users', admin: { readOnly: true } },
    { name: 'completedAt', type: 'date', admin: { readOnly: true } },
    { name: 'cancelledBy', type: 'relationship', relationTo: 'users', admin: { readOnly: true } },
    {
      name: 'dismissedAt',
      type: 'date',
      admin: {
        readOnly: true,
        description: 'When a publisher acknowledged a refused or failed run.',
      },
    },
    { name: 'dismissedBy', type: 'relationship', relationTo: 'users', admin: { readOnly: true } },
  ],
}
