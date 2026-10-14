// Author: M Azim Abdul Majeed | Assisted-by: Claude Code | Created: 2026-09-26T17:00Z | Version: 1
// The configuration history (F-023, MG-006, D-020): every value ever set, one row per version.
// Append-only (D-049): written only by src/modules/config/service.ts writeConfigValue, and the
// database refuses UPDATE and DELETE. Code reads values through getConfig, never from here.
import type { CollectionConfig } from 'payload'

import { never } from '../modules/access/payload-access'
import { readConfig } from '../modules/config/access'
import { CONFIG_KEY_NAMES, CONFIG_KEYS } from '../modules/config/keys'

export const ConfigValues: CollectionConfig = {
  slug: 'config-values',
  admin: {
    useAsTitle: 'key',
    defaultColumns: ['key', 'site', 'version', 'effectiveFrom', 'setBy', 'approvedBy'],
    description:
      'Append-only history of configuration values. Change a value under Config changes.',
  },
  access: {
    read: readConfig,
    create: never,
    update: never,
    delete: never,
  },
  timestamps: true,
  defaultSort: '-createdAt',
  fields: [
    {
      name: 'key',
      type: 'select',
      required: true,
      index: true,
      options: CONFIG_KEY_NAMES.map((k) => ({ label: CONFIG_KEYS[k].label, value: k })),
      admin: { readOnly: true },
    },
    { name: 'site', type: 'relationship', relationTo: 'sites', admin: { readOnly: true } },
    // Written only by writeConfigValue, which checks the key's type first.
    { name: 'value', type: 'json', validate: () => true, admin: { readOnly: true } },
    { name: 'version', type: 'number', required: true, admin: { readOnly: true } },
    { name: 'effectiveFrom', type: 'date', required: true, admin: { readOnly: true } },
    {
      name: 'change',
      type: 'relationship',
      relationTo: 'config-changes',
      required: true,
      admin: { readOnly: true },
    },
    { name: 'setBy', type: 'relationship', relationTo: 'users', admin: { readOnly: true } },
    { name: 'approvedBy', type: 'relationship', relationTo: 'users', admin: { readOnly: true } },
  ],
}
