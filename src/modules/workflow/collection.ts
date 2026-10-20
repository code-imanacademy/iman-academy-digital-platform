// Author: M Azim Abdul Majeed | Assisted-by: Claude Code | Created: 2026-09-28T04:10Z | Version: 5 (2026-10-20: images not shown follow the assumed-consent rule, A-062)
// What every workflow-managed collection shares (F-024, F-025, D-082): who reads it, its workflow
// and schedule endpoints, and the guard that keeps publishing inside the workflow service (R-046).
// Pages, stories and people use this one module, so the rule cannot drift between them. Moved out of
// src/collections/Pages.ts unchanged.
import {
  APIError,
  type Access,
  type CollectionBeforeChangeHook,
  type CollectionSlug,
  type Endpoint,
  type PayloadRequest,
  type Where,
} from 'payload'

import { userOf } from '../access/payload-access'
import { assumedConsentAllowed, imagesNotShown } from '../cms/media'
import { getEnv } from '../system/env'
import { can, sitesFor } from '../access/policy'
import { WORKFLOW_CONTEXT, applyTransition, lockItem, workflowStatus } from './service'
import { scheduleStep, schedulesOf, type Direction } from './schedule'

export const STAFF_CONTENT = [
  'cms.content.create',
  'cms.content.edit',
  'cms.content.review',
  'cms.content.publish',
]

/** Where a permission reaches, as a Payload query on the item's site. */
export function bySite(user: Parameters<typeof sitesFor>[0], permission: string): boolean | Where {
  const sites = sitesFor(user, permission)
  if (sites === 'all') return true
  return sites.length ? { site: { in: sites } } : false
}

/**
 * The public reads the items the condition allows; staff read the sites their content roles cover
 * (R-042). People add "shown on the public site" to the condition (F-014, AC-018).
 */
export function readWhereOrCovered(forPublic: Where): Access {
  return ({ req }) => {
    const reach = STAFF_CONTENT.map((p) => bySite(userOf(req), p))
    if (reach.includes(true)) return true
    const limited = reach.filter((r): r is Where => typeof r === 'object')
    return limited.length ? { or: [forPublic, ...limited] } : forPublic
  }
}

/** The public reads published items; staff read the sites their content roles cover (R-042). */
export const readPublishedOrCovered: Access = readWhereOrCovered({
  _status: { equals: 'published' },
})

/** Drafts and history only of the sites a person's content roles cover (R-042). */
export const readVersionsCovered: Access = ({ req }) => {
  const reach = STAFF_CONTENT.map((p) => sitesFor(userOf(req), p))
  if (reach.includes('all')) return true
  const sites = [...new Set(reach.flatMap((r) => (r === 'all' ? [] : r)))]
  return sites.length ? ({ 'version.site': { in: sites } } as Where) : false
}

const errorResponse = (error: unknown) => {
  const status = (error as { status?: number }).status ?? 500
  const message = status < 500 ? (error as Error).message : 'Something went wrong.'
  return Response.json({ error: message }, { status })
}

/** Reads the item through Payload's access first: nothing about an item this person cannot read. */
const readable = (req: PayloadRequest, collection: CollectionSlug, id: string) =>
  req.payload.findByID({ collection, id, draft: true, depth: 0, overrideAccess: false, req })

/** The workflow status and step endpoints, and the schedule endpoints (F-025), of a collection. */
export function workflowEndpoints(collection: CollectionSlug): Endpoint[] {
  return [
    {
      path: '/:id/workflow',
      method: 'get',
      handler: async (req) => {
        if (!req.user) return Response.json({ error: 'Sign in first.' }, { status: 401 })
        const id = req.routeParams?.id as string
        try {
          const item = await readable(req, collection, id)
          // The images of this version the public will not see yet (D-089): ids and reasons only.
          const notShown = await imagesNotShown(req, item as never, assumedConsentAllowed(getEnv()))
          return Response.json({
            ...(await workflowStatus(req, collection, id)),
            imagesNotShown: notShown,
          })
        } catch (error) {
          return errorResponse(error)
        }
      },
    },
    {
      path: '/:id/workflow',
      method: 'post',
      handler: async (req) => {
        if (!req.user) return Response.json({ error: 'Sign in first.' }, { status: 401 })
        const id = req.routeParams?.id as string
        const body = (await req.json?.()) as { transition?: string; comment?: string } | undefined
        try {
          // Inside the try, like the other three, so the panel always gets { error } (F-012 review).
          await readable(req, collection, id)
          const result = await applyTransition(req, {
            collection,
            id,
            transition: String(body?.transition ?? ''),
            comment: body?.comment ?? null,
          })
          return Response.json(result)
        } catch (error) {
          return errorResponse(error)
        }
      },
    },
    {
      path: '/:id/schedule',
      method: 'get',
      handler: async (req) => {
        if (!req.user) return Response.json({ error: 'Sign in first.' }, { status: 401 })
        const id = req.routeParams?.id as string
        try {
          await readable(req, collection, id)
          return Response.json(await schedulesOf(req, collection, id))
        } catch (error) {
          return errorResponse(error)
        }
      },
    },
    {
      path: '/:id/schedule',
      method: 'post',
      handler: async (req) => {
        if (!req.user) return Response.json({ error: 'Sign in first.' }, { status: 401 })
        const id = req.routeParams?.id as string
        const body = (await req.json?.()) as { direction?: string; runAt?: string } | undefined
        try {
          await readable(req, collection, id)
          const result = await scheduleStep(req, {
            collection,
            id,
            direction: String(body?.direction ?? '') as Direction,
            runAt: String(body?.runAt ?? ''),
          })
          return Response.json(result)
        } catch (error) {
          return errorResponse(error)
        }
      },
    },
  ]
}

/**
 * The guard on every change that does not come from the workflow service: an edit and a workflow
 * step on the same item take turns (review warning 3), publishing is refused (R-046), a changed
 * item returns to draft for its reviews again, and the person's roles must cover the item's site.
 * One address per site, with a clear message (the database index enforces it too).
 */
export function workflowGuard(
  collection: CollectionSlug,
  addressTaken: string,
): CollectionBeforeChangeHook {
  return async ({ data, operation, originalDoc, req, context }) => {
    const fromWorkflow = context[WORKFLOW_CONTEXT] === true
    if (!fromWorkflow) {
      if (operation === 'update' && originalDoc?.id) await lockItem(req, collection, originalDoc.id)
      if (data._status === 'published') {
        throw new APIError('Publishing goes through the workflow panel.', 403, null, true)
      }
      if (operation === 'create') data.workflowState = 'draft'
      else if (originalDoc?.workflowState && originalDoc.workflowState !== 'draft') {
        data.workflowState = 'draft'
      }
      const site = data.site ?? originalDoc?.site
      const siteId = typeof site === 'object' && site ? site.id : site
      const permission = operation === 'create' ? 'cms.content.create' : 'cms.content.edit'
      if (req.user && !can(userOf(req), permission, { site: siteId })) {
        throw new APIError('Your roles do not cover this site.', 403, null, true)
      }
    }
    if (data.slug && data.site) {
      const siteId = typeof data.site === 'object' ? data.site.id : data.site
      const clash = await req.payload.find({
        collection,
        where: {
          and: [
            { slug: { equals: data.slug } },
            { site: { equals: siteId } },
            ...(originalDoc?.id ? [{ id: { not_equals: originalDoc.id } }] : []),
          ],
        },
        limit: 1,
        depth: 0,
        draft: true,
        overrideAccess: true,
        req,
      })
      if (clash.docs.length) throw new APIError(addressTaken, 400, null, true)
    }
    return data
  }
}

/** The workflow state field every workflow collection carries, changed only by the service. */
export const workflowStateField = {
  name: 'workflowState',
  type: 'text',
  defaultValue: 'draft',
  index: true,
  access: { create: () => false, update: () => false },
  admin: {
    position: 'sidebar',
    readOnly: true,
    description: 'Changed only by the workflow panel.',
  },
} as const
