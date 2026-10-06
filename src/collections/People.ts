// Author: M Azim Abdul Majeed | Assisted-by: Claude Code | Created: 2026-10-06T09:40Z | Version: 1
// People profiles (F-014, R-074, AC-018; A-053): one record per educator, leader, board member or
// trustee, with name, role, department, a short biography, an image and a public visibility
// setting. Each belongs to a site (D-023) and moves through the editorial workflow like a page
// (F-024): only the workflow service publishes (R-046). The public reads a profile only while it is
// published and "Show on the public site" is on; the setting starts off, so nobody is shown until
// someone decides they should be (U-013). The image is of the media library of the same site.
import type { CollectionConfig } from 'payload'

import { userOf } from '../modules/access/payload-access'
import { can } from '../modules/access/policy'
import { mediaOfOwnSite } from '../modules/cms/media'
import { PEOPLE_LISTS } from '../modules/cms/people'
import {
  bySite,
  readVersionsCovered,
  readWhereOrCovered,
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

export const People: CollectionConfig = {
  slug: 'people',
  labels: { singular: 'Person', plural: 'People' },
  admin: {
    useAsTitle: 'name',
    defaultColumns: ['name', 'role', 'lists', 'showOnSite', 'site', 'workflowState', '_status'],
    group: 'People',
    components: {
      edit: {
        // The workflow panel stands where Payload's Publish button was (R-046).
        PublishButton: '/modules/workflow/admin/WorkflowPanel#WorkflowPanel',
      },
    },
  },
  versions: { drafts: true, maxPerDoc: 50 },
  defaultSort: 'order',
  indexes: [{ fields: ['site', 'slug'], unique: true }],
  access: {
    // The public: published and shown only (AC-018). Staff: the sites their roles cover (R-042).
    read: readWhereOrCovered({
      and: [{ _status: { equals: 'published' } }, { showOnSite: { equals: true } }],
    }),
    readVersions: readVersionsCovered,
    create: ({ req }) => can(userOf(req), 'cms.content.create'),
    update: ({ req }) => bySite(userOf(req), 'cms.content.edit'),
    // A profile is hidden or archived, never deleted, so its history survives.
    delete: () => false,
  },
  endpoints: workflowEndpoints('people'),
  fields: [
    { name: 'name', type: 'text', required: true, maxLength: 100 },
    {
      name: 'slug',
      type: 'text',
      required: true,
      index: true,
      admin: {
        position: 'sidebar',
        description: 'A short name for the record, such as "aisha-rahman". Not shown publicly yet.',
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
      name: 'showOnSite',
      label: 'Show on the public site',
      type: 'checkbox',
      defaultValue: false,
      index: true,
      admin: {
        position: 'sidebar',
        description:
          'Off: the profile appears nowhere public, even when published. Turn it on only when the person has agreed to be shown.',
      },
    },
    {
      name: 'lists',
      label: 'Appears in',
      type: 'select',
      hasMany: true,
      options: PEOPLE_LISTS.map((l) => ({ ...l })),
      admin: { position: 'sidebar', description: 'The people lists that show this profile.' },
    },
    {
      name: 'order',
      type: 'number',
      min: 0,
      max: 999,
      admin: { position: 'sidebar', description: 'Lists show people from the lowest number up.' },
    },
    {
      name: 'role',
      type: 'text',
      maxLength: 80,
      admin: { description: 'Such as "Class teacher".' },
    },
    {
      name: 'department',
      type: 'text',
      maxLength: 60,
      admin: { description: 'Such as "Early Years".' },
    },
    { name: 'biography', type: 'textarea', maxLength: 1200 },
    {
      name: 'image',
      type: 'upload',
      relationTo: 'media',
      filterOptions: ({ data }) => (data?.site ? { site: { equals: idOf(data.site) } } : true),
    },
  ],
  hooks: {
    beforeChange: [
      workflowGuard('people', 'Another profile on this site uses that short name.'),
      // An image of the profile's own site only (D-023).
      mediaOfOwnSite,
    ],
  },
}
