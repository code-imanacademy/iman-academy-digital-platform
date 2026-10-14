// Author: M Azim Abdul Majeed | Assisted-by: Claude Code | Created: 2026-09-27T12:50Z | Version: 2 (2026-09-27T14:10Z: version history limited to the sites a person manages, review)
// Site settings (F-009, R-069, D-057): one record per site holding its menu, footer, social links,
// banner and search defaults (src/modules/cms/site-settings.ts). The public sees only the published
// version. Holders of cms.navigation.manage for the site save drafts and publish them, with no
// deployment and no review step (D-080, a default). Every published change is audited (R-087). One
// record per site, never deleted; the Trust gets its own when F-037 needs it.
import { APIError, type Access, type CollectionConfig, type Where } from 'payload'

import { userOf } from '../modules/access/payload-access'
import { can, sitesFor } from '../modules/access/policy'
import { changedFields, recordAudit } from '../modules/audit/audit'
import { isSafeHref, validateHref } from '../modules/cms/blocks'
import { SITE_SETTINGS } from '../modules/cms/site-settings'

const PERMISSION = 'cms.navigation.manage'

function bySite(req: Parameters<Access>[0]['req']): boolean | Where {
  const sites = sitesFor(userOf(req), PERMISSION)
  if (sites === 'all') return true
  return sites.length ? { site: { in: sites } } : false
}

const read: Access = ({ req }) => {
  const published: Where = { _status: { equals: 'published' } }
  const reach = bySite(req)
  if (reach === true) return true
  return reach ? { or: [published, reach] } : published
}

const httpsOnly = (value: unknown) =>
  typeof value === 'string' && value.startsWith('https://') && isSafeHref(value)
    ? true
    : 'Use a full https:// address.'

const optionalHref = (value: unknown) =>
  value == null || value === '' ? true : validateHref(value as string, {} as never)

const labelled = (name: string, maxLength = 60) => ({
  name,
  type: 'text' as const,
  required: true,
  maxLength,
})

export const SiteSettings: CollectionConfig = {
  slug: SITE_SETTINGS,
  labels: { singular: 'Site settings', plural: 'Site settings' },
  admin: {
    useAsTitle: 'site',
    defaultColumns: ['site', '_status', 'updatedAt'],
    description:
      'The menu, footer, banner and search defaults of each site. Publish to change the live site.',
  },
  versions: { drafts: true, maxPerDoc: 50 },
  access: {
    read,
    // Drafts and history only for the sites a person manages (review of 2026-09-27, finding 2).
    readVersions: ({ req }) => {
      const sites = sitesFor(userOf(req), PERMISSION)
      if (sites === 'all') return true
      return sites.length ? ({ 'version.site': { in: sites } } as Where) : false
    },
    // Creation cannot be limited by a query; the beforeChange hook checks the record's site, and
    // the site field is unique. Keep both if this changes (review note 10).
    create: ({ req }) => can(userOf(req), PERMISSION),
    update: ({ req }) => bySite(req),
    delete: () => false,
  },
  fields: [
    {
      name: 'site',
      type: 'relationship',
      relationTo: 'sites',
      required: true,
      unique: true,
      admin: { position: 'sidebar' },
    },
    {
      name: 'sections',
      label: 'Menu sections',
      type: 'array',
      required: true,
      minRows: 1,
      maxRows: 6,
      admin: { description: 'The top-level menu, in order. Today: four sections (D-057).' },
      fields: [
        labelled('label', 40),
        {
          name: 'links',
          type: 'array',
          required: true,
          minRows: 1,
          maxRows: 20,
          fields: [
            labelled('label'),
            { name: 'href', type: 'text', required: true, validate: validateHref },
            { name: 'description', type: 'text', maxLength: 80 },
            {
              name: 'style',
              type: 'select',
              defaultValue: 'link',
              options: [
                { label: 'Plain link', value: 'link' },
                { label: 'Button', value: 'button' },
                { label: 'Card (with its description)', value: 'card' },
              ],
            },
          ],
        },
      ],
    },
    {
      name: 'callToAction',
      label: 'Call to action beside the menu',
      type: 'group',
      fields: [
        labelled('label', 30),
        { name: 'href', type: 'text', required: true, validate: validateHref },
      ],
    },
    {
      name: 'footer',
      type: 'group',
      fields: [
        { name: 'address', type: 'textarea', maxLength: 200 },
        { name: 'directionsUrl', type: 'text', validate: optionalHref },
        {
          name: 'phones',
          type: 'array',
          maxRows: 10,
          fields: [
            labelled('label', 40),
            {
              name: 'number',
              type: 'text',
              required: true,
              maxLength: 30,
              validate: (value: unknown) =>
                typeof value === 'string' && /^\+?[\d\s()-]{6,}$/.test(value)
                  ? true
                  : 'Use digits, spaces and an optional leading +.',
            },
          ],
        },
        {
          name: 'links',
          type: 'array',
          maxRows: 12,
          fields: [
            labelled('label'),
            { name: 'href', type: 'text', required: true, validate: validateHref },
          ],
        },
      ],
    },
    {
      name: 'social',
      label: 'Social links',
      type: 'array',
      maxRows: 8,
      fields: [
        {
          name: 'network',
          type: 'select',
          required: true,
          options: ['Facebook', 'Instagram', 'YouTube', 'LinkedIn', 'X', 'TikTok', 'WhatsApp'],
        },
        { name: 'url', type: 'text', required: true, validate: httpsOnly },
      ],
    },
    {
      name: 'banner',
      label: 'Site banner',
      type: 'group',
      admin: { description: 'A short notice above the menu on every page, optionally for a time.' },
      fields: [
        { name: 'enabled', type: 'checkbox', defaultValue: false },
        { name: 'text', type: 'text', maxLength: 160 },
        { name: 'href', type: 'text', validate: optionalHref },
        { name: 'startsAt', type: 'date', admin: { date: { pickerAppearance: 'dayAndTime' } } },
        { name: 'endsAt', type: 'date', admin: { date: { pickerAppearance: 'dayAndTime' } } },
      ],
    },
    {
      name: 'seo',
      label: 'Search engine defaults',
      type: 'group',
      fields: [
        {
          name: 'titleSuffix',
          type: 'text',
          maxLength: 40,
          admin: { description: 'Added after each page title, such as "Iman Academy".' },
        },
        { name: 'defaultDescription', type: 'textarea', maxLength: 160 },
      ],
    },
  ],
  hooks: {
    beforeChange: [
      ({ data, originalDoc, req }) => {
        // The site is fixed once set, and the person's permission must cover it.
        const site = originalDoc?.site ?? data.site
        const siteId = typeof site === 'object' && site ? site.id : site
        if (originalDoc && data.site != null) {
          const next = typeof data.site === 'object' ? data.site.id : data.site
          if (String(next) !== String(siteId))
            throw new APIError('Settings belong to one site and cannot move.', 400, null, true)
        }
        if (req.user && !can(userOf(req), PERMISSION, { site: siteId })) {
          throw new APIError('Your roles do not cover this site.', 403, null, true)
        }
        const banner = data.banner as { startsAt?: string; endsAt?: string } | undefined
        if (
          banner?.startsAt &&
          banner.endsAt &&
          new Date(banner.endsAt) <= new Date(banner.startsAt)
        )
          throw new APIError('The banner must end after it starts.', 400, null, true)
        return data
      },
    ],
    afterChange: [
      async ({ doc, previousDoc, operation, req }) => {
        // Only a published change reaches the public, so only that is audited (R-087).
        if (doc._status !== 'published') return doc
        const change = changedFields(
          operation === 'create' || previousDoc?._status !== 'published' ? null : previousDoc,
          doc,
          ['sections', 'callToAction', 'footer', 'social', 'banner', 'seo'],
        )
        if (change) {
          await recordAudit(req, {
            action: 'site-settings.publish',
            subjectType: SITE_SETTINGS,
            subjectId: doc.id,
            site: typeof doc.site === 'object' ? doc.site?.id : doc.site,
            ...change,
          })
        }
        return doc
      },
    ],
  },
}
