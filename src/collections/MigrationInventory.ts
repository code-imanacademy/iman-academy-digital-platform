// Author: M Azim Abdul Majeed | Assisted-by: Claude Code | Created: 2026-10-14T06:00Z | Version: 1
// The migration inventory (F-005, MG-019, D-050; R-064, AC-006): every address, media file,
// download and form of the old site, with the disposition the owner approved and the approval's
// reference. It is loaded from engineering/migration/ by `pnpm inventory:load`, which runs without
// a person; nobody edits a row here, because a changed disposition needs the owner's approval
// again (D-084). Holders of cms.navigation.manage for a site may read its rows. Every change the
// loader makes is audited. The rules, enforced here on every write:
// - one row per (site, kind, source key, sub-key) (also a unique database index; the sub-key is
//   empty, never null, so the index needs no NULLS NOT DISTINCT, A-058);
// - a redirect or merge row has a target (also a check constraint in the migration).
import { APIError, type Access, type CollectionConfig, type Where } from 'payload'

import { userOf } from '../modules/access/payload-access'
import { sitesFor } from '../modules/access/policy'
import { changedFields, recordAudit } from '../modules/audit/audit'
import { DISPOSITIONS } from '../modules/migration/inventory'
import { INVENTORY_KINDS } from '../modules/migration/inventory-table'

const PERMISSION = 'cms.navigation.manage'
const AUDITED = [
  'sourcePath',
  'wpId',
  'subKey',
  'disposition',
  'targetPath',
  'approvalRef',
  'formFields',
] as const

const idOf = (v: unknown): number | string | null =>
  v == null ? null : typeof v === 'object' ? ((v as { id?: number }).id ?? null) : (v as number)

const bySite: Access = ({ req }) => {
  const sites = sitesFor(userOf(req), PERMISSION)
  if (sites === 'all') return true
  return sites.length ? ({ site: { in: sites } } as Where) : false
}

const refuse = (message: string) => new APIError(message, 400, null, true)

export const MigrationInventory: CollectionConfig = {
  slug: 'migration-inventory',
  dbName: 'migration_inventory_item',
  labels: { singular: 'Inventory row', plural: 'Migration inventory' },
  admin: {
    useAsTitle: 'sourceKey',
    defaultColumns: ['sourceKey', 'kind', 'sourcePath', 'disposition', 'approvalRef', 'site'],
    group: 'Site',
    description:
      "Every address and file of the old site, and what happens to it at the move. Loaded from the owner's approved inventory; it cannot be edited here.",
  },
  indexes: [{ fields: ['site', 'kind', 'sourceKey', 'subKey'], unique: true }],
  access: {
    read: bySite,
    // Only the loader writes, with no person signed in.
    create: () => false,
    update: () => false,
    delete: () => false,
  },
  fields: [
    {
      name: 'site',
      type: 'relationship',
      relationTo: 'sites',
      required: true,
      admin: { position: 'sidebar' },
    },
    {
      name: 'kind',
      type: 'select',
      required: true,
      options: INVENTORY_KINDS.map((k) => ({ label: k, value: k })),
    },
    { name: 'sourceKey', type: 'text', required: true, index: true, label: 'Inventory key' },
    {
      name: 'subKey',
      type: 'text',
      defaultValue: '',
      admin: {
        description: 'Names a row split out of one page (migration-plan.md 7.3); empty otherwise.',
      },
    },
    {
      name: 'sourcePath',
      type: 'text',
      required: true,
      index: true,
      label: 'Old address',
      admin: { description: 'The public path on the old site, without a query string.' },
    },
    { name: 'wpId', type: 'number', label: 'WordPress id' },
    {
      name: 'disposition',
      type: 'select',
      options: DISPOSITIONS.map((d) => ({ label: d, value: d })),
    },
    {
      name: 'targetPath',
      type: 'text',
      label: 'New address',
      admin: {
        description: 'For a redirect or merge: the path on the same site, or a full address.',
      },
    },
    {
      name: 'approvalRef',
      type: 'text',
      label: 'Approval',
      admin: { description: "The id of the owner's decision that approved the disposition." },
    },
    { name: 'approvedAt', type: 'date' },
    {
      name: 'formFields',
      type: 'textarea',
      label: 'Form fields',
      admin: { description: 'For a form: its field names and types only, never a value.' },
    },
    { name: 'notes', type: 'text', maxLength: 200 },
  ],
  hooks: {
    beforeChange: [
      ({ data, originalDoc }) => {
        data.subKey = data.subKey ?? originalDoc?.subKey ?? ''
        const disposition = data.disposition ?? originalDoc?.disposition
        const target = data.targetPath ?? originalDoc?.targetPath
        if ((disposition === 'redirect' || disposition === 'merge') && !target)
          throw refuse(`A ${disposition} row needs a new address.`)
        return data
      },
    ],
    afterChange: [
      async ({ doc, previousDoc, operation, req }) => {
        const change = changedFields(operation === 'create' ? null : previousDoc, doc, AUDITED)
        if (change) {
          await recordAudit(req, {
            action: `migration-inventory.${operation}`,
            subjectType: 'migration-inventory',
            subjectId: doc.id,
            site: idOf(doc.site),
            ...change,
          })
        }
        return doc
      },
    ],
  },
}
