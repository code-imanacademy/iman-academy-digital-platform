// Author: M Azim Abdul Majeed | Assisted-by: Claude Code | Created: 2026-09-28T04:25Z | Version: 1
// Story categories and tags (F-012, R-072, D-082): lists, not content. Holders of
// cms.content.publish for the site create and edit them directly, with no review step, as the menu
// is (D-080); every change is audited. The public reads them all, and their listings live at
// /en/news-and-stories/category/[slug] and /tag/[slug]. Never deleted, so a listing address never
// disappears. The site is fixed once set.
import { APIError, type Access, type CollectionConfig, type Where } from 'payload'

import { userOf } from '../modules/access/payload-access'
import { legacySourceField, legacySourceIndex } from '../modules/cms/legacy-source'
import { can, sitesFor } from '../modules/access/policy'
import { changedFields, recordAudit } from '../modules/audit/audit'

const PERMISSION = 'cms.content.publish'
const SLUG = /^[a-z0-9]+(?:-[a-z0-9]+)*$/

const bySite: Access = ({ req }) => {
  const sites = sitesFor(userOf(req), PERMISSION)
  if (sites === 'all') return true
  return sites.length ? ({ site: { in: sites } } as Where) : false
}

function taxonomy(slug: 'story-categories' | 'story-tags', singular: string, plural: string) {
  const config: CollectionConfig = {
    slug,
    labels: { singular, plural },
    admin: {
      useAsTitle: 'name',
      defaultColumns: ['name', 'slug', 'site', 'updatedAt'],
      group: 'News and stories',
    },
    indexes: [{ fields: ['site', 'slug'], unique: true }, legacySourceIndex],
    access: {
      read: () => true,
      // Creation cannot be limited by a query; the beforeChange hook checks the record's site.
      create: ({ req }) => can(userOf(req), PERMISSION),
      update: bySite,
      delete: () => false,
    },
    fields: [
      { name: 'name', type: 'text', required: true, maxLength: 60 },
      {
        name: 'slug',
        type: 'text',
        required: true,
        index: true,
        admin: {
          position: 'sidebar',
          description: `The address of the ${singular.toLowerCase()}'s listing, such as "achievements".`,
        },
        validate: (value: unknown) =>
          typeof value === 'string' && SLUG.test(value)
            ? true
            : 'Use lower-case words joined by hyphens.',
      },
      {
        name: 'site',
        type: 'relationship',
        relationTo: 'sites',
        required: true,
        admin: { position: 'sidebar' },
      },
      { name: 'description', type: 'textarea', maxLength: 300 },
      legacySourceField,
    ],
    hooks: {
      beforeChange: [
        async ({ data, originalDoc, req }) => {
          const site = originalDoc?.site ?? data.site
          const siteId = typeof site === 'object' && site ? site.id : site
          if (originalDoc && data.site != null) {
            const next = typeof data.site === 'object' ? data.site.id : data.site
            if (String(next) !== String(siteId))
              throw new APIError(
                `A ${singular.toLowerCase()} cannot move to another site.`,
                400,
                null,
                true,
              )
          }
          if (req.user && !can(userOf(req), PERMISSION, { site: siteId })) {
            throw new APIError('Your roles do not cover this site.', 403, null, true)
          }
          if (data.slug) {
            const clash = await req.payload.find({
              collection: slug,
              where: {
                and: [
                  { slug: { equals: data.slug } },
                  { site: { equals: siteId } },
                  ...(originalDoc?.id ? [{ id: { not_equals: originalDoc.id } }] : []),
                ],
              },
              limit: 1,
              depth: 0,
              overrideAccess: true,
              req,
            })
            if (clash.docs.length)
              throw new APIError(
                `Another ${singular.toLowerCase()} on this site uses that address.`,
                400,
                null,
                true,
              )
          }
          return data
        },
      ],
      afterChange: [
        async ({ doc, previousDoc, operation, req }) => {
          const change = changedFields(operation === 'create' ? null : previousDoc, doc, [
            'name',
            'slug',
            'description',
          ])
          if (change) {
            await recordAudit(req, {
              action: `${slug}.${operation}`,
              subjectType: slug,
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
  return config
}

export const StoryCategories = taxonomy('story-categories', 'Category', 'Categories')
export const StoryTags = taxonomy('story-tags', 'Tag', 'Tags')
