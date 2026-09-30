// Author: M Azim Abdul Majeed | Assisted-by: Claude Code | Created: 2026-09-30T10:00Z | Version: 1
// Where an imported item came from (D-050, F-032 slice B): one key per item, such as
// "wordpress:post:4523", unique per site, so the import can run again and find what it made
// before instead of making it twice. Only the import, which runs without a signed-in person, can
// set it; staff see it and cannot change it.
import type { Field, FieldAccess } from 'payload'

const importOnly: FieldAccess = ({ req }) => !req.user

export const legacySourceField: Field = {
  name: 'legacySourceKey',
  label: 'Imported from',
  type: 'text',
  index: true,
  access: { create: importOnly, update: importOnly },
  admin: {
    position: 'sidebar',
    readOnly: true,
    description: 'The WordPress item this was imported from, if any.',
  },
}

/** A second import of the same source item on the same site is refused by the database. */
export const legacySourceIndex = { fields: ['site', 'legacySourceKey'], unique: true }

/** The key of a WordPress item, or of a row split out of one (D-050's sub-key). */
export function legacyKey(type: string, id: number | string, subKey?: string | number): string {
  return `wordpress:${type}:${id}${subKey === undefined ? '' : `:${subKey}`}`
}
