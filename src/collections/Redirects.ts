// Author: M Azim Abdul Majeed | Assisted-by: Claude Code | Created: 2026-09-30T06:10Z | Version: 1
// Redirects (F-031, R-091, R-044, MG-015, D-083; screen SCR-055): old addresses of a site and where
// they now go, kept as data that holders of cms.navigation.manage for the site maintain without a
// deployment. Every change is audited. The proxy serves them (src/proxy.ts), within 30 seconds of a
// save. The rules, enforced here on every write:
// - one row per address per site (also a unique database index);
// - the address is a site path outside the application's own (admin, api, staff), fixed once set;
// - a 301 goes to a path on the same site or an https address on an allowed host; a 410 has none;
// - never more than one hop: a target that is itself redirected is refused, and a redirect that
//   pointed at an address which now redirects is moved on to the new target in the same save.
// A redirect is never deleted, so an address in the migration inventory cannot start answering 404
// (R-044); it is changed, or marked gone (410), instead.
import {
  APIError,
  type Access,
  type CollectionConfig,
  type PayloadRequest,
  type Where,
} from 'payload'

import { userOf } from '../modules/access/payload-access'
import { can, sitesFor } from '../modules/access/policy'
import { changedFields, recordAudit } from '../modules/audit/audit'
import {
  REDIRECT_STATUSES,
  allowedHosts,
  checkTarget,
  isReservedPath,
  normalizePath,
  targetPath,
} from '../modules/cms/redirect-rules'
import { getConfig } from '../modules/config/service'
import { lockItem } from '../modules/workflow/service'

const PERMISSION = 'cms.navigation.manage'
const AUDITED = ['source', 'target', 'statusCode', 'notes'] as const

type Id = number | string

const idOf = (v: unknown): Id | null =>
  v == null ? null : typeof v === 'object' ? ((v as { id?: Id }).id ?? null) : (v as Id)

const bySite: Access = ({ req }) => {
  const sites = sitesFor(userOf(req), PERMISSION)
  if (sites === 'all') return true
  return sites.length ? ({ site: { in: sites } } as Where) : false
}

const refuse = (message: string, status = 400) => new APIError(message, status, null, true)

async function redirectsWhere(req: PayloadRequest, where: Where) {
  return (
    await req.payload.find({
      collection: 'redirects',
      where,
      depth: 0,
      limit: 1000,
      pagination: false,
      overrideAccess: true,
      req,
    })
  ).docs
}

export const Redirects: CollectionConfig = {
  slug: 'redirects',
  labels: { singular: 'Redirect', plural: 'Redirects' },
  admin: {
    useAsTitle: 'source',
    defaultColumns: ['source', 'statusCode', 'target', 'site', 'origin', 'updatedAt'],
    group: 'Site',
    description:
      'Old addresses and where they now go. A change is live within 30 seconds. Redirects are never deleted: change the target, or mark the address gone.',
  },
  indexes: [{ fields: ['site', 'source'], unique: true }],
  access: {
    // Only the proxy, which reads the table directly, serves redirects to the public.
    read: bySite,
    // Creation cannot be limited by a query; the beforeChange hook checks the record's site.
    create: ({ req }) => can(userOf(req), PERMISSION),
    update: bySite,
    delete: () => false,
  },
  fields: [
    {
      name: 'source',
      type: 'text',
      required: true,
      index: true,
      label: 'Old address',
      admin: {
        description:
          'The path visitors arrive at, such as /our-journey/. A trailing slash makes no difference. It cannot be changed once saved.',
      },
    },
    {
      name: 'statusCode',
      type: 'select',
      required: true,
      defaultValue: '301',
      label: 'Answer',
      options: [
        { label: 'Moved permanently (301)', value: '301' },
        { label: 'Gone (410)', value: '410' },
      ],
    },
    {
      name: 'target',
      type: 'text',
      label: 'New address',
      admin: {
        description:
          'A path on this site, such as /en/explore/our-journey, or an https address on an allowed host. Leave empty for Gone.',
        condition: (data) => data?.statusCode !== '410',
      },
    },
    {
      name: 'site',
      type: 'relationship',
      relationTo: 'sites',
      required: true,
      admin: { position: 'sidebar' },
    },
    {
      name: 'origin',
      type: 'select',
      required: true,
      defaultValue: 'staff',
      options: [
        { label: 'Staff', value: 'staff' },
        { label: 'Import', value: 'import' },
      ],
      admin: { position: 'sidebar', readOnly: true },
    },
    {
      name: 'inventoryKey',
      type: 'text',
      label: 'Inventory key',
      admin: {
        position: 'sidebar',
        readOnly: true,
        description: 'The migration inventory row this redirect came from (F-005), if any.',
      },
    },
    {
      name: 'createdBy',
      type: 'relationship',
      relationTo: 'users',
      admin: { position: 'sidebar', readOnly: true },
    },
    { name: 'notes', type: 'textarea', maxLength: 500 },
  ],
  hooks: {
    beforeChange: [
      async ({ data, originalDoc, operation, req }) => {
        const siteId = idOf(originalDoc?.site ?? data.site)
        if (siteId == null) throw refuse('Choose the site.')
        if (originalDoc && data.site != null && String(idOf(data.site)) !== String(siteId))
          throw refuse('A redirect cannot move to another site.')
        if (req.user && !can(userOf(req), PERMISSION, { site: siteId }))
          throw refuse('Your roles do not cover this site.', 403)
        // Saves on one site take turns until their transaction ends, so two saves at once cannot
        // each pass the one-hop checks below and together store a chain (review of 2026-09-30).
        await lockItem(req, 'redirects-site', siteId)

        // The address: normalised, outside the application's own, fixed once saved.
        const source = normalizePath(originalDoc?.source ?? data.source)
        if (!source)
          throw refuse('The old address must be a path on this site, such as /our-journey/.')
        if (originalDoc && data.source != null && normalizePath(data.source) !== source)
          throw refuse('The old address cannot be changed. Create a new redirect instead.')
        if (source === '/' || isReservedPath(source))
          throw refuse('That address belongs to the platform itself and cannot be redirected.')
        data.source = source

        if (operation === 'create') {
          // People create staff redirects; only the import, which runs without a person, sets its own.
          if (req.user) {
            data.origin = 'staff'
            data.inventoryKey = null
          }
          data.createdBy = req.user ? req.user.id : null
        } else {
          data.origin = originalDoc.origin
          data.inventoryKey = originalDoc.inventoryKey
          data.createdBy = originalDoc.createdBy
        }

        const status = data.statusCode ?? originalDoc?.statusCode ?? '301'
        if (!(REDIRECT_STATUSES as readonly string[]).includes(status))
          throw refuse('Choose Moved permanently (301) or Gone (410).')

        const clash = await redirectsWhere(req, {
          and: [
            { site: { equals: siteId } },
            { source: { equals: source } },
            ...(originalDoc?.id ? [{ id: { not_equals: originalDoc.id } }] : []),
          ],
        })
        if (clash.length) throw refuse(`${source} already has a redirect on this site.`)

        if (status === '410') {
          data.target = null
          const incoming = await redirectsWhere(req, {
            and: [{ site: { equals: siteId } }, { statusCode: { equals: '301' } }],
          })
          const count = incoming.filter((r) => targetPath(r.target) === source).length
          if (count)
            throw refuse(
              `${count} redirect${count === 1 ? ' points' : 's point'} to ${source}. Send ${count === 1 ? 'it' : 'them'} somewhere else before marking this address gone.`,
            )
          return data
        }

        const sites = await req.payload.find({
          collection: 'sites',
          depth: 0,
          limit: 100,
          overrideAccess: true,
          req,
        })
        const hosts = allowedHosts(
          sites.docs.map((s) => s.domain),
          await getConfig(req.payload, 'redirects.allowed-hosts'),
        )
        const checked = checkTarget(data.target ?? originalDoc?.target, hosts)
        if (!checked.ok) throw refuse(checked.message)
        const to = targetPath(checked.target)
        if (to === source) throw refuse('A redirect cannot point at its own address.')
        if (to) {
          const onward = await redirectsWhere(req, {
            and: [{ site: { equals: siteId } }, { source: { equals: to } }],
          })
          if (onward[0])
            throw refuse(
              onward[0].statusCode === '410'
                ? `${to} is marked gone. Choose an address that is live.`
                : `${to} itself redirects to ${onward[0].target}. Point this redirect at ${onward[0].target} instead, so visitors arrive in one step.`,
            )
        }
        data.target = checked.target
        return data
      },
    ],
    afterChange: [
      async ({ doc, previousDoc, operation, req }) => {
        const change = changedFields(operation === 'create' ? null : previousDoc, doc, AUDITED)
        if (change) {
          await recordAudit(req, {
            action: `redirect.${operation}`,
            subjectType: 'redirects',
            subjectId: doc.id,
            site: idOf(doc.site),
            ...change,
          })
        }
        // One hop only: redirects that pointed at this address now go straight to its target.
        if (doc.statusCode === '301' && doc.target) {
          const earlier = await redirectsWhere(req, {
            and: [
              { site: { equals: idOf(doc.site) } },
              { statusCode: { equals: '301' } },
              { id: { not_equals: doc.id } },
            ],
          })
          for (const r of earlier.filter((r) => targetPath(r.target) === doc.source)) {
            await req.payload.update({
              collection: 'redirects',
              id: r.id,
              data: { target: doc.target },
              overrideAccess: true,
              req,
            })
          }
        }
        return doc
      },
    ],
  },
}
