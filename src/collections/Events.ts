// Author: M Azim Abdul Majeed | Assisted-by: Claude Code | Created: 2026-10-06T16:10Z | Version: 1
// Events (F-013, R-073, AC-017; A-055): dated happenings of a site with a venue, an audience, a
// status (scheduled, postponed, cancelled), a registration state and link, an image of the same
// site, a summary and a body of the approved blocks. Each moves through the editorial workflow
// like a page (F-024), scheduling included (F-025): only the workflow service publishes (R-046).
// An event is listed as upcoming until it ends, and stays at its address afterwards
// (src/modules/cms/events.ts). Old events of 2019 to 2022 stay news items (D-070).
import { APIError, type CollectionBeforeChangeHook, type CollectionConfig } from 'payload'

import { userOf } from '../modules/access/payload-access'
import { can } from '../modules/access/policy'
import { STORY_BLOCKS } from '../modules/cms/blocks'
import { EVENT_STATUSES, REGISTRATION_STATES } from '../modules/cms/events'
import { isSafeHref } from '../modules/cms/href'
import { mediaOfOwnSite } from '../modules/cms/media'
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

/** The end is never before the start; with no end, the event ends when it starts. */
const dates: CollectionBeforeChangeHook = ({ data, originalDoc }) => {
  const startsAt = data.startsAt ?? originalDoc?.startsAt
  let endsAt = data.endsAt !== undefined ? data.endsAt : originalDoc?.endsAt
  if (!startsAt) return data
  // An event that ended when it started keeps doing so when its start moves, unless the end is
  // changed too; otherwise a start moved earlier would quietly stretch it (review of 2026-10-06).
  const same = (a: unknown, b: unknown) =>
    a != null && b != null && new Date(a as string).getTime() === new Date(b as string).getTime()
  if (
    originalDoc &&
    same(originalDoc.endsAt, originalDoc.startsAt) &&
    same(endsAt, originalDoc.endsAt) &&
    !same(startsAt, originalDoc.startsAt)
  )
    endsAt = data.endsAt = startsAt
  if (!endsAt) data.endsAt = startsAt
  else if (new Date(endsAt).getTime() < new Date(startsAt).getTime())
    throw new APIError('The event cannot end before it starts.', 400, null, true)
  // Field validators do not run on draft saves, so the link rule is enforced here on every save.
  const url = data.registration?.url
  if (url && !isSafeHref(url))
    throw new APIError('Use a path on this site or an https:// address.', 400, null, true)
  return data
}

const sameSiteOption = ({ data }: { data?: { site?: unknown } }) =>
  data?.site ? { site: { equals: idOf(data.site) } } : true

export const Events: CollectionConfig = {
  slug: 'events',
  labels: { singular: 'Event', plural: 'Events' },
  admin: {
    useAsTitle: 'title',
    defaultColumns: ['title', 'startsAt', 'eventStatus', 'site', 'workflowState', '_status'],
    group: 'News and stories',
    components: {
      edit: {
        // The workflow panel stands where Payload's Publish button was (R-046).
        PublishButton: '/modules/workflow/admin/WorkflowPanel#WorkflowPanel',
      },
    },
  },
  versions: { drafts: true, maxPerDoc: 50 },
  defaultSort: '-startsAt',
  indexes: [{ fields: ['site', 'slug'], unique: true }],
  access: {
    read: readPublishedOrCovered,
    readVersions: readVersionsCovered,
    create: ({ req }) => can(userOf(req), 'cms.content.create'),
    update: ({ req }) => bySite(userOf(req), 'cms.content.edit'),
    // Archived through the workflow, never deleted, so addresses and history survive.
    delete: () => false,
  },
  endpoints: workflowEndpoints('events'),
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
          'The event\'s address after /en/news-and-stories/events/, such as "sports-day-2026".',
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
      name: 'startsAt',
      label: 'Starts',
      type: 'date',
      required: true,
      index: true,
      admin: {
        position: 'sidebar',
        date: { pickerAppearance: 'dayAndTime', displayFormat: 'd MMMM yyyy, h:mm a' },
      },
    },
    {
      name: 'endsAt',
      label: 'Ends',
      type: 'date',
      index: true,
      admin: {
        position: 'sidebar',
        date: { pickerAppearance: 'dayAndTime', displayFormat: 'd MMMM yyyy, h:mm a' },
        description:
          'Empty: the event ends when it starts. It leaves the upcoming list once it ends.',
      },
    },
    {
      // Not "status": Payload's drafts already use that name for the published state.
      name: 'eventStatus',
      label: 'Status',
      type: 'select',
      required: true,
      defaultValue: 'scheduled',
      options: EVENT_STATUSES.map((s) => ({ ...s })),
      admin: { position: 'sidebar' },
    },
    { name: 'venue', type: 'text', maxLength: 120 },
    {
      name: 'audience',
      type: 'text',
      maxLength: 120,
      admin: { description: 'Such as "Parents of Primary Years".' },
    },
    {
      name: 'registration',
      type: 'group',
      fields: [
        {
          name: 'state',
          type: 'select',
          required: true,
          defaultValue: 'none',
          options: REGISTRATION_STATES.map((s) => ({ ...s })),
        },
        {
          name: 'url',
          label: 'Registration link',
          type: 'text',
          admin: {
            description:
              'Shown only while registration is open. A path on this site or an https:// address.',
          },
        },
      ],
    },
    {
      name: 'featuredImage',
      label: 'Image',
      type: 'upload',
      relationTo: 'media',
      admin: { position: 'sidebar' },
      filterOptions: sameSiteOption,
    },
    {
      name: 'summary',
      type: 'textarea',
      required: true,
      maxLength: 300,
      admin: { description: 'One or two sentences, shown in lists and under the title.' },
    },
    {
      name: 'layout',
      label: 'Body',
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
      workflowGuard('events', 'Another event on this site uses that address.'),
      dates,
      mediaOfOwnSite,
    ],
  },
}
