// Author: M Azim Abdul Majeed | Assisted-by: Claude Code | Created: 2026-10-20T11:15Z | Version: 1
// Products and their categories (F-045, AC-082, AC-083; A-070, A-071; SCR-031, SCR-032). A product
// is of one site and so of its legal entity (A-068), fixed once made, like a fund. It moves through
// the editorial workflow, so a reviewer approves it before it is public (R-125), and editing it
// needs the shop role of its site as well as the content permission the workflow checks. Its price
// and each variant's are whole minor units; a variant's SKU is unique within the product. The stock
// of a tracked product is in stock-adjustments and orders (src/modules/commerce/stock.ts), never a
// number typed here.
import {
  APIError,
  type Access,
  type CollectionAfterChangeHook,
  type CollectionBeforeChangeHook,
  type CollectionConfig,
  type Where,
} from 'payload'

import { userOf } from '../modules/access/payload-access'
import { can, sitesFor } from '../modules/access/policy'
import { changedFields, recordAudit } from '../modules/audit/audit'
import { STORY_BLOCKS } from '../modules/cms/blocks'
import { mediaOfOwnSite } from '../modules/cms/media'
import { PRODUCT_CATEGORIES, PRODUCTS } from '../modules/commerce/catalogue'
import { CURRENCIES } from '../modules/payments/money'
import { entityForSite } from '../modules/payments/entities'
import {
  bySite,
  readVersionsCovered,
  readWhereOrCovered,
  workflowEndpoints,
  workflowGuard,
  workflowStateField,
} from '../modules/workflow/collection'
import { WORKFLOW_CONTEXT } from '../modules/workflow/service'

const SLUG = /^[a-z0-9]+(?:-[a-z0-9]+)*$/
const SKU = /^[A-Z0-9][A-Z0-9-]{0,39}$/

const idOf = (v: unknown) =>
  v == null
    ? null
    : typeof v === 'object'
      ? (v as { id?: number | string }).id
      : (v as number | string)

const wholeMinor = (value: unknown) =>
  value == null || (Number.isSafeInteger(value) && (value as number) > 0)
    ? true
    : 'Enter a whole number of minor units above zero, such as 250000 for 2,500.00 LKR.'

/** The site's entity, set on create; site and currency never change (A-068). */
const entityOfSite: CollectionBeforeChangeHook = async ({ data, operation, originalDoc, req }) => {
  if (operation === 'update') {
    if (data.site !== undefined && idOf(data.site) !== idOf(originalDoc?.site))
      throw new APIError('A product stays on its site and with its legal entity.', 400, null, true)
    if (data.currency !== undefined && data.currency !== originalDoc?.currency)
      throw new APIError("A product's currency does not change once it is made.", 400, null, true)
    data.entity = originalDoc?.entity
    return data
  }
  const entity = await entityForSite(req.payload, idOf(data.site)!, req)
  if (!entity)
    throw new APIError('This site has no legal entity to receive money.', 400, null, true)
  data.entity = entity.id
  return data
}

const shopPermission: CollectionBeforeChangeHook = ({ data, originalDoc, req, context }) => {
  if (!req.user || context[WORKFLOW_CONTEXT] === true) return data
  const site = idOf(data.site ?? originalDoc?.site)
  if (!can(userOf(req), 'shop.products.manage', { site: site ?? undefined }))
    throw new APIError('Changing products needs the shop role of this site.', 403, null, true)
  return data
}

const skusValid: CollectionBeforeChangeHook = ({ data, originalDoc }) => {
  const variants = (data.variants ?? originalDoc?.variants ?? []) as { sku?: string }[]
  const skus = [data.sku ?? originalDoc?.sku, ...variants.map((v) => v.sku)]
  for (const sku of skus)
    if (typeof sku !== 'string' || !SKU.test(sku))
      throw new APIError(
        'A SKU is capital letters, digits and hyphens, such as TSHIRT-M.',
        400,
        null,
        true,
      )
  if (new Set(skus).size !== skus.length)
    throw new APIError(
      'Each SKU of a product, its variants included, is different.',
      400,
      null,
      true,
    )
  return data
}

const auditPrices: CollectionAfterChangeHook = async ({ doc, previousDoc, operation, req }) => {
  const change = changedFields(operation === 'create' ? null : previousDoc, doc, [
    'priceMinor',
    'variants',
    'stockMode',
    'available',
  ])
  if (change)
    await recordAudit(req, {
      action: 'products.price-or-stock-settings',
      subjectType: PRODUCTS,
      subjectId: doc.id,
      site: idOf(doc.site) as number | null,
      ...change,
    })
  return doc
}

export const Products: CollectionConfig = {
  slug: PRODUCTS,
  admin: {
    useAsTitle: 'title',
    defaultColumns: ['title', 'sku', 'priceMinor', 'category', 'site', '_status'],
    group: 'Shop',
    components: {
      edit: { PublishButton: '/modules/workflow/admin/WorkflowPanel#WorkflowPanel' },
    },
  },
  versions: { drafts: true, maxPerDoc: 50 },
  defaultSort: 'order',
  indexes: [{ fields: ['site', 'slug'], unique: true }],
  access: {
    read: readWhereOrCovered({ _status: { equals: 'published' } }),
    readVersions: readVersionsCovered,
    create: ({ req }) =>
      can(userOf(req), 'shop.products.manage') && can(userOf(req), 'cms.content.create'),
    update: ({ req }) => bySite(userOf(req), 'cms.content.edit'),
    // Orders point at products: a product is made unavailable or unpublished, never deleted.
    delete: () => false,
  },
  endpoints: workflowEndpoints(PRODUCTS as never),
  fields: [
    { name: 'title', type: 'text', required: true, maxLength: 120 },
    {
      name: 'slug',
      type: 'text',
      required: true,
      index: true,
      admin: { position: 'sidebar', description: 'The address: /en/shop/<slug>.' },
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
      admin: { position: 'sidebar', readOnly: true },
    },
    workflowStateField,
    {
      name: 'sku',
      label: 'SKU',
      type: 'text',
      required: true,
      admin: { description: 'The product code, such as TSHIRT. Variants have their own.' },
    },
    {
      name: 'category',
      type: 'relationship',
      relationTo: PRODUCT_CATEGORIES as never,
      admin: { position: 'sidebar' },
    },
    { name: 'summary', type: 'textarea', required: true, maxLength: 300 },
    {
      name: 'images',
      type: 'upload',
      relationTo: 'media',
      hasMany: true,
      maxRows: 8,
      admin: { description: 'Shown once ready for the public (D-089).' },
    },
    { name: 'layout', label: 'Description', type: 'blocks', blocks: STORY_BLOCKS },
    {
      name: 'priceMinor',
      label: 'Price, in minor units',
      type: 'number',
      required: true,
      validate: wholeMinor,
      admin: { description: '250000 is 2,500.00 LKR. A variant may have its own.' },
    },
    {
      name: 'currency',
      type: 'select',
      required: true,
      defaultValue: 'LKR',
      options: Object.keys(CURRENCIES).map((c) => ({ label: c, value: c })),
      admin: { position: 'sidebar' },
    },
    {
      name: 'variants',
      type: 'array',
      maxRows: 30,
      admin: { description: 'Sizes or colours. With variants, a buyer must choose one (AC-083).' },
      fields: [
        { name: 'label', type: 'text', required: true, maxLength: 40 },
        { name: 'sku', label: 'SKU', type: 'text', required: true },
        {
          name: 'priceMinor',
          label: 'Price, in minor units (empty: the product price)',
          type: 'number',
          validate: wholeMinor,
        },
      ],
    },
    {
      name: 'stockMode',
      type: 'select',
      required: true,
      defaultValue: 'tracked',
      options: [
        { label: 'Tracked: never sold beyond stock', value: 'tracked' },
        { label: 'Untracked: always available', value: 'untracked' },
      ],
      admin: { position: 'sidebar', description: 'A-017. Stock is added under Stock adjustments.' },
    },
    {
      name: 'available',
      label: 'On sale',
      type: 'checkbox',
      defaultValue: true,
      admin: { position: 'sidebar', description: 'Off: the page shows, it cannot be bought.' },
    },
    { name: 'order', type: 'number', min: 0, max: 999, admin: { position: 'sidebar' } },
  ],
  hooks: {
    beforeChange: [
      workflowGuard(PRODUCTS as never, 'Another product on this site uses that address.'),
      shopPermission,
      entityOfSite,
      skusValid,
      mediaOfOwnSite,
    ],
    afterChange: [auditPrices],
  },
}

const categoryBySite: Access = ({ req }) => {
  const sites = sitesFor(userOf(req), 'shop.products.manage')
  if (sites === 'all') return true
  return sites.length ? ({ site: { in: sites } } as Where) : false
}

/** Shop categories: a list the shop manager keeps, read by everyone, never deleted (as D-082). */
export const ProductCategories: CollectionConfig = {
  slug: PRODUCT_CATEGORIES,
  labels: { singular: 'Shop category', plural: 'Shop categories' },
  admin: { useAsTitle: 'name', defaultColumns: ['name', 'slug', 'site'], group: 'Shop' },
  indexes: [{ fields: ['site', 'slug'], unique: true }],
  access: {
    read: () => true,
    create: ({ req }) => can(userOf(req), 'shop.products.manage'),
    update: categoryBySite,
    delete: () => false,
  },
  fields: [
    { name: 'name', type: 'text', required: true, maxLength: 60 },
    {
      name: 'slug',
      type: 'text',
      required: true,
      validate: (value: unknown) =>
        typeof value === 'string' && SLUG.test(value)
          ? true
          : 'Use lower-case words joined by hyphens.',
    },
    { name: 'site', type: 'relationship', relationTo: 'sites', required: true },
    { name: 'order', type: 'number', min: 0, max: 999 },
  ],
  hooks: {
    beforeChange: [
      ({ data, originalDoc, req }) => {
        const site = idOf(data.site ?? originalDoc?.site)
        if (req.user && !can(userOf(req), 'shop.products.manage', { site: site ?? undefined }))
          throw new APIError('Your roles do not cover this site.', 403, null, true)
        return data
      },
    ],
  },
}
