// Author: M Azim Abdul Majeed | Assisted-by: Claude Code | Created: 2026-09-24T15:10Z | Version: 11 (2026-10-20: /en/search reserved for the search results, F-029)
// Pages built from the approved Academy blocks (F-010, R-070, AC-014), each belonging to a site
// (D-023) and moved through the editorial workflow (F-024). Only the workflow service publishes:
// any other attempt to publish, through the admin panel, the API or code, is refused (R-046).
// The public reads published pages only; staff read and edit the sites their roles cover (R-042).
// A page of the kind "programme" carries the programme's facts (F-011, src/modules/cms/programmes.ts).
import { APIError, type CollectionBeforeChangeHook, type CollectionConfig } from 'payload'

import { userOf } from '../modules/access/payload-access'
import {
  legacySourceField,
  legacySourceHashField,
  legacySourceIndex,
} from '../modules/cms/legacy-source'
import { can } from '../modules/access/policy'
import { PAGE_BLOCKS } from '../modules/cms/blocks'
import { mediaOfOwnSite } from '../modules/cms/media'
import { programmeComplete, programmeFields } from '../modules/cms/programmes'
import {
  bySite,
  readPublishedOrCovered,
  readVersionsCovered,
  workflowEndpoints,
  workflowGuard,
  workflowStateField,
} from '../modules/workflow/collection'

// Addresses the news and stories routes own (D-082), and the document (F-018), event (F-013) and
// publication (F-017) addresses: a page there would never be shown. /en/documents,
// /en/news-and-stories/events and /en/news-and-stories/publications themselves stay pages, the lists
// (SCR-021, SCR-012, SCR-015). /en/search is the search results (SCR-024, F-029); the fund pages
// (/en/support-us/give/..., SCR-027) and /en/donate (SCR-028, SCR-029) are fundraising's (F-039, F-040);
// /en/shop and everything under it is the shop's (F-045, F-046).
const RESERVED =
  /^en\/(?:news-and-stories\/(?:stories|category|tag)(?:\/|$)|news-and-stories\/(?:events|publications)\/|documents\/|search(?:\/|$)|support-us\/give\/|donate(?:\/|$)|shop(?:\/|$))/

// Field validators do not run on draft saves, so the hook refuses it on every save.
const notReserved: CollectionBeforeChangeHook = ({ data }) => {
  if (typeof data.slug === 'string' && RESERVED.test(data.slug))
    throw new APIError(
      'That address belongs to the story, event, publication or document pages. Choose another.',
      400,
      null,
      true,
    )
  return data
}

const SLUG = /^(?:home|[a-z0-9]+(?:-[a-z0-9]+)*(?:\/[a-z0-9]+(?:-[a-z0-9]+)*)*)$/

export const Pages: CollectionConfig = {
  slug: 'pages',
  admin: {
    useAsTitle: 'title',
    defaultColumns: ['title', 'slug', 'kind', 'site', 'workflowState', '_status', 'updatedAt'],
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
  indexes: [{ fields: ['site', 'slug'], unique: true }, legacySourceIndex],
  access: {
    read: readPublishedOrCovered,
    // Drafts and history only of the sites a person's content roles cover (R-042; the same gap as
    // the site settings, found by the review of 2026-09-27).
    readVersions: readVersionsCovered,
    create: ({ req }) => can(userOf(req), 'cms.content.create'),
    update: ({ req }) => bySite(userOf(req), 'cms.content.edit'),
    // Pages are archived through the workflow, never deleted, so addresses and history survive.
    delete: () => false,
  },
  // Workflow status and steps, and scheduled publish and unpublish (F-025).
  endpoints: workflowEndpoints('pages'),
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
        typeof value !== 'string' || !SLUG.test(value)
          ? 'Use lower-case words joined by hyphens, with / between levels.'
          : RESERVED.test(value)
            ? 'That address belongs to the story, event, publication or document pages. Choose another.'
            : true,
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
    ...programmeFields,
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
      notReserved,
      workflowGuard('pages', 'Another page on this site uses that address.'),
      mediaOfOwnSite,
      programmeComplete,
    ],
  },
}
