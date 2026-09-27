// Author: M Azim Abdul Majeed | Assisted-by: Claude Code | Created: 2026-09-24T15:10Z | Version: 4 (2026-09-27T14:20Z: version history limited to the sites a person covers)
// Pages built from the approved Academy blocks (F-010, R-070, AC-014), each belonging to a site
// (D-023) and moved through the editorial workflow (F-024). Only the workflow service publishes:
// any other attempt to publish, through the admin panel, the API or code, is refused (R-046).
// The public reads published pages only; staff read and edit the sites their roles cover (R-042).
import { APIError, type Access, type CollectionConfig, type Where } from 'payload'

import { userOf } from '../modules/access/payload-access'
import { can, sitesFor } from '../modules/access/policy'
import { PAGE_BLOCKS } from '../modules/cms/blocks'
import {
  WORKFLOW_CONTEXT,
  applyTransition,
  lockItem,
  workflowStatus,
} from '../modules/workflow/service'
import { scheduleStep, schedulesOf, type Direction } from '../modules/workflow/schedule'

const SLUG = /^(?:home|[a-z0-9]+(?:-[a-z0-9]+)*(?:\/[a-z0-9]+(?:-[a-z0-9]+)*)*)$/

const STAFF_CONTENT = [
  'cms.content.create',
  'cms.content.edit',
  'cms.content.review',
  'cms.content.publish',
]

/** Where a permission reaches, as a Payload query on the page's site. */
function bySite(user: Parameters<typeof sitesFor>[0], permission: string): boolean | Where {
  const sites = sitesFor(user, permission)
  if (sites === 'all') return true
  return sites.length ? { site: { in: sites } } : false
}

const read: Access = ({ req }) => {
  const user = userOf(req)
  const published: Where = { _status: { equals: 'published' } }
  const reach = STAFF_CONTENT.map((p) => bySite(user, p))
  if (reach.includes(true)) return true
  const limited = reach.filter((r): r is Where => typeof r === 'object')
  return limited.length ? { or: [published, ...limited] } : published
}

export const Pages: CollectionConfig = {
  slug: 'pages',
  admin: {
    useAsTitle: 'title',
    defaultColumns: ['title', 'slug', 'site', 'workflowState', '_status', 'updatedAt'],
    components: {
      edit: {
        // The workflow panel stands where Payload's Publish button was (R-046).
        PublishButton: '/modules/workflow/admin/WorkflowPanel#WorkflowPanel',
      },
    },
  },
  versions: { drafts: true, maxPerDoc: 50 },
  // One page per address per site, enforced by the database, so two creations at once cannot
  // both take it (re-review finding). The check in beforeChange gives the clear message.
  indexes: [{ fields: ['site', 'slug'], unique: true }],
  access: {
    read,
    // Drafts and history only of the sites a person's content roles cover (R-042; the same gap as
    // the site settings, found by the review of 2026-09-27).
    readVersions: ({ req }) => {
      const reach = STAFF_CONTENT.map((p) => sitesFor(userOf(req), p))
      if (reach.includes('all')) return true
      const sites = [...new Set(reach.flatMap((r) => (r === 'all' ? [] : r)))]
      return sites.length ? ({ 'version.site': { in: sites } } as Where) : false
    },
    create: ({ req }) => can(userOf(req), 'cms.content.create'),
    update: ({ req }) => bySite(userOf(req), 'cms.content.edit'),
    // Pages are archived through the workflow, never deleted, so addresses and history survive.
    delete: () => false,
  },
  endpoints: [
    {
      path: '/:id/workflow',
      method: 'get',
      handler: async (req) => {
        if (!req.user) return Response.json({ error: 'Sign in first.' }, { status: 401 })
        const id = req.routeParams?.id as string
        try {
          // Reading through Payload's access first: no status for a page this person cannot read.
          await req.payload.findByID({
            collection: 'pages',
            id,
            draft: true,
            depth: 0,
            overrideAccess: false,
            req,
          })
          return Response.json(await workflowStatus(req, 'pages', id))
        } catch (error) {
          const status = (error as { status?: number }).status ?? 500
          const message = status < 500 ? (error as Error).message : 'Something went wrong.'
          return Response.json({ error: message }, { status })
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
        await req.payload.findByID({
          collection: 'pages',
          id,
          draft: true,
          depth: 0,
          overrideAccess: false,
          req,
        })
        try {
          const result = await applyTransition(req, {
            collection: 'pages',
            id,
            transition: String(body?.transition ?? ''),
            comment: body?.comment ?? null,
          })
          return Response.json(result)
        } catch (error) {
          const status = (error as { status?: number }).status ?? 500
          return Response.json(
            { error: status < 500 ? (error as Error).message : 'Something went wrong.' },
            { status },
          )
        }
      },
    },
    {
      // Scheduled publish and unpublish (F-025): the item's schedules, and setting a new one.
      path: '/:id/schedule',
      method: 'get',
      handler: async (req) => {
        if (!req.user) return Response.json({ error: 'Sign in first.' }, { status: 401 })
        const id = req.routeParams?.id as string
        try {
          await req.payload.findByID({
            collection: 'pages',
            id,
            draft: true,
            depth: 0,
            overrideAccess: false,
            req,
          })
          return Response.json(await schedulesOf(req, 'pages', id))
        } catch (error) {
          const status = (error as { status?: number }).status ?? 500
          const message = status < 500 ? (error as Error).message : 'Something went wrong.'
          return Response.json({ error: message }, { status })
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
          await req.payload.findByID({
            collection: 'pages',
            id,
            draft: true,
            depth: 0,
            overrideAccess: false,
            req,
          })
          const result = await scheduleStep(req, {
            collection: 'pages',
            id,
            direction: String(body?.direction ?? '') as Direction,
            runAt: String(body?.runAt ?? ''),
          })
          return Response.json(result)
        } catch (error) {
          const status = (error as { status?: number }).status ?? 500
          const message = status < 500 ? (error as Error).message : 'Something went wrong.'
          return Response.json({ error: message }, { status })
        }
      },
    },
  ],
  fields: [
    { name: 'title', type: 'text', required: true, maxLength: 120 },
    {
      name: 'slug',
      type: 'text',
      required: true,
      index: true,
      admin: {
        position: 'sidebar',
        description:
          'The address after the site name, such as "admissions" or "about/our-story". "home" is the home page.',
      },
      validate: (value: unknown) =>
        typeof value === 'string' && SLUG.test(value)
          ? true
          : 'Use lower-case words joined by hyphens, with / between levels.',
    },
    {
      name: 'site',
      type: 'relationship',
      relationTo: 'sites',
      required: true,
      admin: { position: 'sidebar' },
    },
    {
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
    },
    {
      name: 'hero',
      type: 'group',
      fields: [
        {
          name: 'heading',
          type: 'text',
          required: true,
          maxLength: 120,
          admin: { description: 'The one main heading of the page.' },
        },
        { name: 'intro', type: 'textarea', maxLength: 300 },
      ],
    },
    { name: 'layout', type: 'blocks', blocks: PAGE_BLOCKS, admin: { initCollapsed: false } },
    {
      name: 'seo',
      type: 'group',
      label: 'Search engines',
      fields: [
        { name: 'metaTitle', type: 'text', maxLength: 60 },
        { name: 'metaDescription', type: 'textarea', maxLength: 160 },
      ],
    },
  ],
  hooks: {
    beforeChange: [
      async ({ data, operation, originalDoc, req, context }) => {
        const fromWorkflow = context[WORKFLOW_CONTEXT] === true
        if (!fromWorkflow) {
          // An edit and a workflow step on the same page take turns (review warning 3).
          if (operation === 'update' && originalDoc?.id)
            await lockItem(req, 'pages', originalDoc.id)
          if (data._status === 'published') {
            throw new APIError('Publishing goes through the workflow panel.', 403, null, true)
          }
          if (operation === 'create') data.workflowState = 'draft'
          // Changed content needs its reviews again: the working copy returns to draft.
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
            collection: 'pages',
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
          if (clash.docs.length)
            throw new APIError('Another page on this site uses that address.', 400, null, true)
        }
        return data
      },
    ],
  },
}
