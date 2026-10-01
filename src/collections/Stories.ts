// Author: M Azim Abdul Majeed | Assisted-by: Claude Code | Created: 2026-09-28T04:35Z | Version: 2 (2026-10-01T07:20Z: the featured image and the publish check of its images, F-020, D-086)
// News and stories (F-012, R-072, D-082): dated, attributed articles with a category, tags, a body
// built from the approved Academy blocks, and related stories. Each belongs to a site (D-023) and
// moves through the editorial workflow like a page (F-024), scheduling included (F-025): only the
// workflow service publishes (R-046). The author is an attribution (a public display name), never
// an account (migration plan section 7.2). The featured image is of the media library (F-020), and
// publishing is refused while an image it uses is not ready for the public (AC-024, D-086).
import { APIError, type CollectionBeforeChangeHook, type CollectionConfig } from 'payload'

import { userOf } from '../modules/access/payload-access'
import {
  legacySourceField,
  legacySourceHashField,
  legacySourceIndex,
} from '../modules/cms/legacy-source'
import { can } from '../modules/access/policy'
import { STORY_BLOCKS } from '../modules/cms/blocks'
import { mediaOfOwnSite, mediaReadyToPublish } from '../modules/cms/media'
import {
  bySite,
  readPublishedOrCovered,
  readVersionsCovered,
  workflowEndpoints,
  workflowGuard,
  workflowStateField,
} from '../modules/workflow/collection'

const SLUG = /^[a-z0-9]+(?:-[a-z0-9]+)*$/

const idOf = (v: unknown) =>
  v == null
    ? null
    : typeof v === 'object'
      ? (v as { id?: number | string }).id
      : (v as number | string)

/** A story's category, tags and related stories must be of its own site (D-023). */
const sameSite: CollectionBeforeChangeHook = async ({ data, originalDoc, req }) => {
  const site = idOf(data.site ?? originalDoc?.site)
  const check = async (
    collection: 'story-categories' | 'story-tags' | 'stories',
    ids: unknown[],
  ) => {
    const wanted = ids.map(idOf).filter((x) => x != null)
    if (!wanted.length) return
    const found = await req.payload.find({
      collection,
      where: { and: [{ id: { in: wanted } }, { site: { equals: site } }] },
      limit: wanted.length,
      depth: 0,
      draft: collection === 'stories',
      overrideAccess: true,
      req,
    })
    if (found.docs.length !== new Set(wanted.map(String)).size)
      throw new APIError(
        'Categories, tags and related stories must be of the same site.',
        400,
        null,
        true,
      )
  }
  if (data.category !== undefined) await check('story-categories', [data.category])
  if (data.tags !== undefined) await check('story-tags', data.tags ?? [])
  if (data.related !== undefined) {
    const related = (data.related ?? []) as unknown[]
    if (originalDoc?.id && related.some((r) => String(idOf(r)) === String(originalDoc.id)))
      throw new APIError('A story cannot be related to itself.', 400, null, true)
    await check('stories', related)
  }
  return data
}

const sameSiteOption = ({ data }: { data?: { site?: unknown } }) =>
  data?.site ? { site: { equals: idOf(data.site) } } : true

export const Stories: CollectionConfig = {
  slug: 'stories',
  labels: { singular: 'Story', plural: 'Stories' },
  admin: {
    useAsTitle: 'title',
    defaultColumns: ['title', 'date', 'category', 'site', 'workflowState', '_status'],
    group: 'News and stories',
    components: {
      edit: {
        // The workflow panel stands where Payload's Publish button was (R-046).
        PublishButton: '/modules/workflow/admin/WorkflowPanel#WorkflowPanel',
      },
    },
  },
  versions: { drafts: true, maxPerDoc: 50 },
  defaultSort: '-date',
  indexes: [{ fields: ['site', 'slug'], unique: true }, legacySourceIndex],
  access: {
    read: readPublishedOrCovered,
    readVersions: readVersionsCovered,
    create: ({ req }) => can(userOf(req), 'cms.content.create'),
    update: ({ req }) => bySite(userOf(req), 'cms.content.edit'),
    // Stories are archived through the workflow, never deleted, so addresses and history survive.
    delete: () => false,
  },
  endpoints: workflowEndpoints('stories'),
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
          'The story\'s address after /en/news-and-stories/stories/, such as "sports-day-2026".',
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
    workflowStateField,
    legacySourceField,
    legacySourceHashField,
    {
      name: 'date',
      type: 'date',
      required: true,
      index: true,
      defaultValue: () => new Date().toISOString(),
      admin: {
        position: 'sidebar',
        date: { pickerAppearance: 'dayOnly', displayFormat: 'd MMMM yyyy' },
        description: 'The date shown on the story. Listings are newest first by this date.',
      },
    },
    {
      name: 'authorName',
      label: 'Author',
      type: 'text',
      maxLength: 80,
      admin: { position: 'sidebar', description: 'The name shown as the author, if any.' },
    },
    {
      name: 'category',
      type: 'relationship',
      relationTo: 'story-categories',
      admin: { position: 'sidebar' },
      filterOptions: sameSiteOption,
    },
    {
      name: 'tags',
      type: 'relationship',
      relationTo: 'story-tags',
      hasMany: true,
      maxRows: 10,
      admin: { position: 'sidebar' },
      filterOptions: sameSiteOption,
    },
    {
      name: 'featuredImage',
      type: 'upload',
      relationTo: 'media',
      admin: {
        position: 'sidebar',
        description: 'Shown above the story and on its card in listings.',
      },
      filterOptions: sameSiteOption,
    },
    {
      name: 'summary',
      type: 'textarea',
      required: true,
      maxLength: 300,
      admin: { description: 'One or two sentences, shown in listings and under the title.' },
    },
    {
      name: 'layout',
      label: 'Body',
      type: 'blocks',
      blocks: STORY_BLOCKS,
      admin: { initCollapsed: false },
    },
    {
      name: 'related',
      label: 'Related stories',
      type: 'relationship',
      relationTo: 'stories',
      hasMany: true,
      maxRows: 3,
      filterOptions: ({ id, data }) => ({
        ...(id ? { id: { not_equals: id } } : {}),
        ...(data?.site ? { site: { equals: idOf(data.site) } } : {}),
      }),
    },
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
      workflowGuard('stories', 'Another story on this site uses that address.'),
      sameSite,
      mediaOfOwnSite,
      mediaReadyToPublish,
    ],
  },
}
