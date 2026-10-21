// Author: M Azim Abdul Majeed | Assisted-by: Claude Code | Created: 2026-09-24T12:10Z | Version: 3 (2026-10-20: the money compartment, F-038, D-098)
// The permission vocabulary of the platform (F-022, D-018). Codes are declared here, in code, so a
// check can never name a permission that does not exist. Which codes a role holds is data that
// authorised administrators edit without a code change (R-082). Admissions, fundraising, shop,
// medical and proof-of-income codes arrive with their milestones as separate compartments: until
// then no role can hold them, so no content role can reach that data (AC-029).

export interface PermissionDefinition {
  label: string
  /** Holding it makes a role privileged: a second factor is required (A-006). */
  privileged: boolean
}

export const PERMISSIONS = {
  'identity.users.manage': {
    label: 'Create staff accounts and change their status, email and sign-in method',
    privileged: true,
  },
  'identity.second-factor.reset': {
    label: "Reset a person's second factor",
    privileged: true,
  },
  'access.roles.manage': { label: 'Edit roles and assign them to people', privileged: true },
  'access.sites.manage': { label: 'Edit sites and their addresses', privileged: true },
  'audit.read': { label: 'Read the audit log', privileged: true },
  'config.manage': { label: 'Change configuration', privileged: true },
  'cms.content.create': { label: 'Create content drafts', privileged: false },
  'cms.content.edit': { label: 'Edit content drafts', privileged: false },
  'cms.content.review': { label: 'Review content submitted for review', privileged: false },
  'cms.content.publish': { label: 'Publish, schedule and unpublish content', privileged: true },
  'cms.navigation.manage': { label: 'Change menus and redirects', privileged: true },
  'cms.media.manage': { label: 'Upload and edit media', privileged: false },
  'cms.forms.manage': {
    label: 'Create and change forms: their fields, mailbox and privacy notice',
    privileged: true,
  },
  // The enquiry compartment (D-092): the public's names, addresses and messages. No content, Trust
  // or shop role holds it.
  'enquiries.handle': { label: 'Read enquiries and mark them handled', privileged: true },
  // The money compartment (F-038, D-098): payments and their history. No content, Trust content
  // or enquiry role holds it (AC-029).
  'payments.read': { label: 'Read payments and their history', privileged: true },
  'payments.manage': {
    label: 'Record refunds and resolve payment exceptions',
    privileged: true,
  },
  // Fundraising (F-039, F-040): funds of a site, and its donors' names and emails, a compartment of
  // their own that no content, Trust content, enquiry or shop role holds.
  'fundraising.funds.manage': { label: 'Create and change funds and campaigns', privileged: false },
  'fundraising.donations.read': { label: 'Read donations and donor details', privileged: true },
  // The shop (F-045 to F-049): products of a site, its orders with the buyers' names, emails, phones
  // and addresses (a compartment of their own), and its stock.
  'shop.products.manage': {
    label: 'Create and change products and shop categories',
    privileged: false,
  },
  'shop.orders.read': { label: 'Read orders and buyer details', privileged: true },
  'shop.orders.manage': { label: 'Move orders and record refunds', privileged: true },
  'shop.stock.manage': { label: 'Adjust stock', privileged: false },
} as const satisfies Record<string, PermissionDefinition>

export type Permission = keyof typeof PERMISSIONS

export const PERMISSION_CODES = Object.keys(PERMISSIONS) as Permission[]

export function isPermission(code: unknown): code is Permission {
  return typeof code === 'string' && Object.hasOwn(PERMISSIONS, code)
}

/**
 * The role bundles shipped with Milestone 1 (A-005). They are created when missing and are then
 * the administrators' to change, except the system administrator role, which is locked so that
 * account and role management can never be edited away.
 */
export const DEFAULT_ROLES: ReadonlyArray<{
  key: string
  name: string
  description: string
  permissions: Permission[]
  locked: boolean
}> = [
  {
    key: 'system-administrator',
    name: 'System administrator',
    description: 'Manages staff accounts, roles, sites, configuration and the audit log.',
    permissions: [
      'identity.users.manage',
      'identity.second-factor.reset',
      'access.roles.manage',
      'access.sites.manage',
      'audit.read',
      'config.manage',
    ],
    locked: true,
  },
  {
    key: 'content-contributor',
    name: 'Content contributor',
    description: 'Drafts pages, news and events, and uploads media.',
    permissions: ['cms.content.create', 'cms.content.edit', 'cms.media.manage'],
    locked: false,
  },
  {
    key: 'content-reviewer',
    name: 'Content reviewer',
    description: 'Reviews drafts submitted for review.',
    permissions: ['cms.content.review'],
    locked: false,
  },
  {
    key: 'publisher',
    name: 'Publisher',
    description:
      'Publishes and schedules reviewed content, and changes menus, redirects and forms.',
    permissions: [
      'cms.content.review',
      'cms.content.publish',
      'cms.navigation.manage',
      'cms.forms.manage',
    ],
    locked: false,
  },
  {
    key: 'trust-content-editor',
    name: 'Trust content editor',
    description: 'Drafts content and uploads media. Assign it for the Trust site.',
    permissions: ['cms.content.create', 'cms.content.edit', 'cms.media.manage'],
    locked: false,
  },
  {
    key: 'enquiry-handler',
    name: 'Enquiry handler',
    description: "Reads the enquiries sent through the site's forms and marks them handled.",
    permissions: ['enquiries.handle'],
    locked: false,
  },
  {
    key: 'fundraising-officer',
    name: 'Fundraising officer',
    description:
      "Drafts the site's funds and campaigns, and reads its donations, donors and payments. Assign it per site: the Trust's money is the Trust's.",
    permissions: [
      'cms.content.create',
      'cms.content.edit',
      'fundraising.funds.manage',
      'fundraising.donations.read',
      'payments.read',
    ],
    locked: false,
  },
  {
    key: 'shop-manager',
    name: 'Shop manager',
    description:
      "Drafts the site's products, keeps its stock, and moves and refunds its orders. Assign it per site.",
    permissions: [
      'cms.content.create',
      'cms.content.edit',
      'shop.products.manage',
      'shop.orders.read',
      'shop.orders.manage',
      'shop.stock.manage',
      'payments.read',
    ],
    locked: false,
  },
]

/** The two sites of the platform (D-023). Addresses per environment come from configuration. */
export const DEFAULT_SITES: ReadonlyArray<{ key: string; name: string }> = [
  { key: 'main', name: 'Iman Academy' },
  { key: 'trust', name: 'Iman Academy Trust' },
]
