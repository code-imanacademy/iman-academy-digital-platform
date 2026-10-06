// Author: M Azim Abdul Majeed | Assisted-by: Claude Code | Created: 2026-10-06T17:40Z | Version: 1
// The publications catalogue (F-017, R-077, AC-021; A-056): books and booklets of a site with
// title, authors, edition, ISBN, year, cover, summary and a body of the approved blocks. Each moves
// through the editorial workflow like a page (F-024): only the workflow service publishes (R-046).
// Milestone 1 catalogues only: there is no sale or download state to switch on here (R-077); the
// shop of Milestone 2 (F-045, F-051) adds a product that points at a publication.
import { APIError, type CollectionBeforeChangeHook, type CollectionConfig } from 'payload'

import { userOf } from '../modules/access/payload-access'
import { can } from '../modules/access/policy'
import { STORY_BLOCKS } from '../modules/cms/blocks'
import { mediaOfOwnSite } from '../modules/cms/media'
import { normaliseIsbn } from '../modules/cms/publications'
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

/** An ISBN is checked and stored without spaces or hyphens; validators skip drafts, hooks do not. */
const isbn: CollectionBeforeChangeHook = ({ data }) => {
  if (data.isbn === undefined) return data
  const text = typeof data.isbn === 'string' ? data.isbn.trim() : ''
  if (!text) {
    data.isbn = null
    return data
  }
  const normal = normaliseIsbn(text)
  if (!normal)
    throw new APIError(
      'That is not a valid ISBN. Check the 10 or 13 digits, such as 978-955-1234-56-7.',
      400,
      null,
      true,
    )
  data.isbn = normal
  return data
}

export const Publications: CollectionConfig = {
  slug: 'publications',
  labels: { singular: 'Publication', plural: 'Publications' },
  admin: {
    useAsTitle: 'title',
    defaultColumns: ['title', 'authors', 'year', 'isbn', 'site', '_status'],
    group: 'News and stories',
    components: {
      edit: {
        // The workflow panel stands where Payload's Publish button was (R-046).
        PublishButton: '/modules/workflow/admin/WorkflowPanel#WorkflowPanel',
      },
    },
  },
  versions: { drafts: true, maxPerDoc: 50 },
  defaultSort: '-year',
  indexes: [{ fields: ['site', 'slug'], unique: true }],
  access: {
    read: readPublishedOrCovered,
    readVersions: readVersionsCovered,
    create: ({ req }) => can(userOf(req), 'cms.content.create'),
    update: ({ req }) => bySite(userOf(req), 'cms.content.edit'),
    delete: () => false,
  },
  endpoints: workflowEndpoints('publications'),
  fields: [
    { name: 'title', type: 'text', required: true, maxLength: 160 },
    {
      name: 'slug',
      type: 'text',
      required: true,
      index: true,
      admin: {
        position: 'sidebar',
        description:
          'The address after /en/news-and-stories/publications/, such as "stories-of-the-prophets".',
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
    {
      name: 'authors',
      type: 'text',
      maxLength: 200,
      admin: { description: 'As printed, such as "Aisha Rahman and Yusuf Ali".' },
    },
    {
      name: 'edition',
      type: 'text',
      maxLength: 60,
      admin: { description: 'Such as "Second edition".' },
    },
    {
      name: 'isbn',
      label: 'ISBN',
      type: 'text',
      maxLength: 20,
      admin: {
        position: 'sidebar',
        description: 'Where the publication has one: 10 or 13 digits.',
      },
    },
    {
      name: 'year',
      type: 'number',
      min: 1900,
      max: 2100,
      admin: { position: 'sidebar', description: 'The year of this edition.' },
    },
    {
      name: 'cover',
      type: 'upload',
      relationTo: 'media',
      admin: { position: 'sidebar' },
      filterOptions: ({ data }) => (data?.site ? { site: { equals: idOf(data.site) } } : true),
    },
    {
      name: 'summary',
      type: 'textarea',
      maxLength: 300,
      admin: { description: 'One or two sentences, shown under the title and in search results.' },
    },
    {
      name: 'layout',
      label: 'About the publication',
      type: 'blocks',
      blocks: STORY_BLOCKS,
      admin: { initCollapsed: false },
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
      workflowGuard('publications', 'Another publication on this site uses that address.'),
      isbn,
      // The cover is an image of the same site (D-023).
      mediaOfOwnSite,
    ],
  },
}
