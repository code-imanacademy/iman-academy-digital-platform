// Author: M Azim Abdul Majeed | Assisted-by: Claude Code | Created: 2026-10-20T12:10Z | Version: 2 (2026-10-20: the currency is fixed and audited, second review)
// Funds and campaigns (F-039, R-118 to R-126, AC-063 to AC-066; A-068, A-069; SCR-027). Each is a
// fund of one site and so of one legal entity (A-068), set here from the site and never changed:
// a fund cannot move between sites, so Academy and Trust money never meet (R-121). It moves through
// the editorial workflow like a page, so a reviewer approves it before it is public (R-125). The
// public reads it only while published and, for a campaign, between its dates (AC-065). Editing
// needs the fund permission of the site as well as the content permission the workflow checks.
import {
  APIError,
  type Access,
  type CollectionAfterChangeHook,
  type CollectionBeforeChangeHook,
  type CollectionConfig,
} from 'payload'

import { userOf } from '../modules/access/payload-access'
import { can } from '../modules/access/policy'
import { changedFields, recordAudit } from '../modules/audit/audit'
import { STORY_BLOCKS } from '../modules/cms/blocks'
import { mediaOfOwnSite } from '../modules/cms/media'
import { FUND_CLASSES, FUND_KINDS, FUNDS, publicFundsWhere } from '../modules/fundraising/funds'
import { CURRENCIES } from '../modules/payments/money'
import { entityForSite } from '../modules/payments/entities'
import { WORKFLOW_CONTEXT } from '../modules/workflow/service'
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

const read: Access = (args) => readWhereOrCovered(publicFundsWhere(new Date()))(args)

const wholeMinor = (value: unknown) =>
  value == null || (Number.isSafeInteger(value) && (value as number) > 0)
    ? true
    : 'Enter a whole number of minor units above zero, such as 500000 for 5,000.00 LKR.'

/** The site's entity, set on create; the site never changes (A-068, R-121). */
const entityOfSite: CollectionBeforeChangeHook = async ({ data, operation, originalDoc, req }) => {
  if (operation === 'update') {
    if (data.site !== undefined && idOf(data.site) !== idOf(originalDoc?.site))
      throw new APIError('A fund stays on its site and with its legal entity.', 400, null, true)
    // The currency is fixed too: progress and donations are counted in it (second review, finding 6).
    if (data.currency !== undefined && data.currency !== originalDoc?.currency)
      throw new APIError("A fund's currency does not change once it is made.", 400, null, true)
    data.entity = originalDoc?.entity
    return data
  }
  const entity = await entityForSite(req.payload, idOf(data.site)!, req)
  if (!entity)
    throw new APIError('This site has no legal entity to receive money.', 400, null, true)
  data.entity = entity.id
  return data
}

/** Editing a fund needs the fund permission of its site too (the workflow checks the content one). */
const fundPermission: CollectionBeforeChangeHook = ({ data, originalDoc, req, context }) => {
  if (!req.user || context[WORKFLOW_CONTEXT] === true) return data
  const site = idOf(data.site ?? originalDoc?.site)
  if (!can(userOf(req), 'fundraising.funds.manage', { site: site ?? undefined }))
    throw new APIError('Changing funds needs the fundraising role of this site.', 403, null, true)
  return data
}

const restrictedNamesPurpose: CollectionBeforeChangeHook = ({ data, originalDoc }) => {
  const cls = data.classification ?? originalDoc?.classification
  const purpose = (data.restrictedPurpose ?? originalDoc?.restrictedPurpose ?? '').trim?.()
  if (cls === 'restricted' && !purpose)
    throw new APIError('A restricted fund names what its money is for.', 400, null, true)
  return data
}

const campaignHasDates: CollectionBeforeChangeHook = ({ data, originalDoc }) => {
  const kind = data.kind ?? originalDoc?.kind
  if (kind !== 'campaign') return data
  const starts = data.startsAt ?? originalDoc?.startsAt
  const ends = data.endsAt ?? originalDoc?.endsAt
  if (!starts) throw new APIError('A campaign needs a start date.', 400, null, true)
  if (ends && new Date(ends).getTime() <= new Date(starts).getTime())
    throw new APIError('A campaign ends after it starts.', 400, null, true)
  return data
}

/** Changes to what money a fund takes are audited (platform-guardrails.md). */
const auditMoneySettings: CollectionAfterChangeHook = async ({
  doc,
  previousDoc,
  operation,
  req,
}) => {
  const change = changedFields(operation === 'create' ? null : previousDoc, doc, [
    'classification',
    'restrictedPurpose',
    'acceptingDonations',
    'targetMinor',
    'showTarget',
    'currency',
  ])
  if (change)
    await recordAudit(req, {
      action: 'funds.money-settings',
      subjectType: FUNDS,
      subjectId: doc.id,
      site: idOf(doc.site) as number | null,
      ...change,
    })
  return doc
}

export const Funds: CollectionConfig = {
  slug: FUNDS,
  labels: { singular: 'Fund or campaign', plural: 'Funds and campaigns' },
  admin: {
    useAsTitle: 'title',
    defaultColumns: ['title', 'kind', 'classification', 'site', '_status', 'updatedAt'],
    group: 'Money',
    components: {
      edit: { PublishButton: '/modules/workflow/admin/WorkflowPanel#WorkflowPanel' },
    },
  },
  versions: { drafts: true, maxPerDoc: 50 },
  defaultSort: 'order',
  indexes: [{ fields: ['site', 'slug'], unique: true }],
  access: {
    read,
    readVersions: readVersionsCovered,
    create: ({ req }) =>
      can(userOf(req), 'fundraising.funds.manage') && can(userOf(req), 'cms.content.create'),
    update: ({ req }) => bySite(userOf(req), 'cms.content.edit'),
    // Donations point at funds: a fund is closed or unpublished, never deleted.
    delete: () => false,
  },
  endpoints: workflowEndpoints(FUNDS as never),
  fields: [
    { name: 'title', type: 'text', required: true, maxLength: 120 },
    {
      name: 'slug',
      type: 'text',
      required: true,
      index: true,
      admin: {
        position: 'sidebar',
        description: 'The address: /en/support-us/give/<slug>.',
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
      admin: {
        position: 'sidebar',
        description: 'Fixed once created: it decides who receives the money.',
      },
    },
    {
      name: 'entity',
      label: 'Received by',
      type: 'relationship',
      relationTo: 'legal-entities',
      admin: {
        position: 'sidebar',
        readOnly: true,
        description: "The site's legal entity (A-068).",
      },
    },
    workflowStateField,
    {
      name: 'kind',
      type: 'select',
      required: true,
      defaultValue: 'fund',
      options: FUND_KINDS.map((k) => ({ ...k })),
    },
    {
      name: 'classification',
      type: 'select',
      required: true,
      defaultValue: 'unrestricted',
      options: FUND_CLASSES.map((c) => ({ ...c })),
      admin: {
        description: 'Money given to a restricted fund is used only for its purpose (U-033).',
      },
    },
    {
      name: 'restrictedPurpose',
      type: 'text',
      maxLength: 120,
      admin: {
        condition: (data) => data?.classification === 'restricted',
        description: 'Such as "Zakat" or "The new science building". Shown to donors.',
      },
    },
    {
      name: 'summary',
      type: 'textarea',
      required: true,
      maxLength: 300,
      admin: { description: 'One or two sentences, on cards and in search results.' },
    },
    { name: 'image', type: 'upload', relationTo: 'media' },
    { name: 'layout', label: 'Story', type: 'blocks', blocks: STORY_BLOCKS },
    {
      type: 'row',
      fields: [
        {
          name: 'startsAt',
          type: 'date',
          admin: {
            condition: (data) => data?.kind === 'campaign',
            date: { pickerAppearance: 'dayAndTime' },
          },
        },
        {
          name: 'endsAt',
          type: 'date',
          admin: {
            condition: (data) => data?.kind === 'campaign',
            date: { pickerAppearance: 'dayAndTime' },
          },
        },
      ],
    },
    {
      name: 'currency',
      type: 'select',
      required: true,
      defaultValue: 'LKR',
      options: Object.keys(CURRENCIES).map((c) => ({ label: c, value: c })),
      admin: { position: 'sidebar', description: 'LKR until more are accepted (U-027).' },
    },
    {
      name: 'acceptingDonations',
      type: 'checkbox',
      defaultValue: true,
      admin: { position: 'sidebar', description: 'Off: the page shows, the donate form does not.' },
    },
    {
      name: 'showTarget',
      label: 'Show the target and progress',
      type: 'checkbox',
      defaultValue: false,
      admin: { description: 'Progress counts confirmed donations only (A-069).' },
    },
    {
      name: 'targetMinor',
      label: 'Target, in minor units',
      type: 'number',
      validate: wholeMinor,
      admin: {
        condition: (data) => data?.showTarget === true,
        description: '500000000 is 5,000,000.00 LKR.',
      },
    },
    {
      name: 'suggestedAmounts',
      type: 'array',
      maxRows: 6,
      admin: {
        description: 'Amounts offered as buttons, in minor units. The donor may type another.',
      },
      fields: [{ name: 'amountMinor', type: 'number', required: true, validate: wholeMinor }],
    },
    {
      name: 'minimumMinor',
      label: 'Smallest donation, in minor units',
      type: 'number',
      defaultValue: 10000,
      validate: wholeMinor,
      admin: { position: 'sidebar', description: '10000 is 100.00 LKR.' },
    },
    {
      name: 'order',
      type: 'number',
      min: 0,
      max: 999,
      admin: { position: 'sidebar', description: 'Lists show funds from the lowest number up.' },
    },
  ],
  hooks: {
    beforeChange: [
      workflowGuard(FUNDS as never, 'Another fund on this site uses that address.'),
      fundPermission,
      entityOfSite,
      restrictedNamesPurpose,
      campaignHasDates,
      mediaOfOwnSite,
    ],
    afterChange: [auditMoneySettings],
  },
}
