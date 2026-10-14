// Author: M Azim Abdul Majeed | Assisted-by: Claude Code | Created: 2026-09-26T17:00Z | Version: 1
// Changes to configuration (F-023, D-020, R-083): the one way a person changes a value. A change
// is validated against its key's type before anything is stored (AC-030). An ordinary change takes
// effect at once; a high-impact change waits until a second authorised administrator approves it
// (AC-031). A change is never edited afterwards: only its decision is recorded. Every request,
// approval, rejection and applied value writes an audit event (R-048).
import {
  APIError,
  ValidationError,
  type CollectionAfterChangeHook,
  type CollectionBeforeValidateHook,
  type CollectionConfig,
  type PayloadRequest,
} from 'payload'

import { requires, userOf } from '../modules/access/payload-access'
import { can, sitesFor } from '../modules/access/policy'
import { recordAudit } from '../modules/audit/audit'
import {
  CONFIG_KEY_NAMES,
  CONFIG_KEYS,
  isConfigKey,
  parseConfigInput,
  type ConfigKeyName,
} from '../modules/config/keys'
import { readConfig } from '../modules/config/access'
import { currentConfig, writeConfigValue } from '../modules/config/service'

type Id = number | string

const idOf = (v: unknown): number | null => {
  const raw = v && typeof v === 'object' ? (v as { id?: Id }).id : (v as Id | null | undefined)
  return raw == null || raw === '' ? null : Number(raw)
}

/** Everything a change stores except its status. None of it changes after the change is made. */
const LOCKED_FIELDS = [
  'key',
  'site',
  'value',
  'parsedValue',
  'effectiveFrom',
  'requestedBy',
  'decidedBy',
  'decidedAt',
] as const

/** Whether an incoming field equals what is stored: relationships by id, dates by instant. */
function sameStored(field: string, incoming: unknown, stored: unknown): boolean {
  if (['site', 'requestedBy', 'decidedBy'].includes(field)) return idOf(incoming) === idOf(stored)
  if (['effectiveFrom', 'decidedAt'].includes(field)) {
    const time = (v: unknown) => (v == null || v === '' ? null : new Date(String(v)).getTime())
    return time(incoming) === time(stored)
  }
  return JSON.stringify(incoming ?? null) === JSON.stringify(stored ?? null)
}

const fieldError = (path: string, message: string) =>
  new ValidationError({ collection: 'config-changes', errors: [{ path, message }] })

/** May this person change or approve values for that site, or for every site when site is empty? */
function mayManage(req: PayloadRequest, site: number | null): boolean {
  const user = userOf(req)
  if (site == null) return sitesFor(user, 'config.manage') === 'all'
  return can(user, 'config.manage', { site })
}

const IMPACT_LIST = CONFIG_KEY_NAMES.map(
  (k) =>
    `${CONFIG_KEYS[k].label}${CONFIG_KEYS[k].highImpact ? ' (high impact: a second administrator approves)' : ''}: ${CONFIG_KEYS[k].impact}`,
).join(' | ')

const beforeValidate: CollectionBeforeValidateHook = ({ data, operation, originalDoc, req }) => {
  const actor = idOf(req.user)
  if (actor == null) throw new APIError('Sign in first.', 401)
  const next = { ...(data ?? {}) }

  if (operation === 'create') {
    const key = next.key
    if (!isConfigKey(key)) throw fieldError('key', 'Pick one of the listed keys.')
    const definition = CONFIG_KEYS[key]
    const site = idOf(next.site)
    if (site != null && definition.scope === 'global') {
      throw fieldError('site', 'This value applies to every site. Leave the site empty.')
    }
    if (!mayManage(req, site)) {
      throw new APIError('You may not change configuration for this site.', 403)
    }
    const parsed = parseConfigInput(key, next.value as string | null | undefined)
    if (!parsed.ok) throw fieldError('value', parsed.message)
    const now = new Date()
    const asked = next.effectiveFrom ? new Date(next.effectiveFrom as string) : now
    return {
      ...next,
      site,
      parsedValue: parsed.value,
      // A value never takes effect in the past: that would reorder the history.
      effectiveFrom: (asked.getTime() < now.getTime() ? now : asked).toISOString(),
      status: definition.highImpact ? 'pending' : 'applied',
      requestedBy: actor,
      decidedBy: definition.highImpact ? null : actor,
      decidedAt: definition.highImpact ? null : now.toISOString(),
    }
  }

  // An update records a decision on a waiting change, and nothing else: every other stored field is
  // locked, whatever the status does, and the person must manage the change's site (review of
  // 2026-09-26, findings 1 and 2).
  const before = originalDoc as Record<string, unknown>
  if (!mayManage(req, idOf(before.site))) {
    throw new APIError('You may not decide configuration changes for this site.', 403)
  }
  for (const field of LOCKED_FIELDS) {
    if (field in next && !sameStored(field, next[field], before[field])) {
      throw fieldError(field, 'A change cannot be edited. Create a new change instead.')
    }
  }
  const status = next.status ?? before.status
  if (status === before.status) return { ...next, site: idOf(before.site) }
  if (before.status !== 'pending' || !['applied', 'rejected'].includes(String(status))) {
    throw fieldError('status', 'Only a waiting change can be approved or rejected.')
  }
  if (status === 'applied' && idOf(before.requestedBy) === actor) {
    throw fieldError('status', 'A second administrator must approve a change you requested.')
  }
  const now = new Date()
  const asked = new Date(String(before.effectiveFrom))
  return {
    ...next,
    site: idOf(before.site),
    decidedBy: actor,
    decidedAt: now.toISOString(),
    effectiveFrom: (asked.getTime() < now.getTime() ? now : asked).toISOString(),
  }
}

const afterChange: CollectionAfterChangeHook = async ({ doc, previousDoc, operation, req }) => {
  const key = doc.key as ConfigKeyName
  const site = idOf(doc.site)
  const becameApplied =
    doc.status === 'applied' && (operation === 'create' || previousDoc?.status === 'pending')
  if (becameApplied) {
    const before = await currentConfig(req.payload, key, site)
    await writeConfigValue(req, {
      key,
      site,
      value: doc.parsedValue,
      effectiveFrom: doc.effectiveFrom,
      change: doc.id,
      setBy: idOf(doc.requestedBy),
      approvedBy: operation === 'update' ? idOf(doc.decidedBy) : null,
    })
    await recordAudit(req, {
      action: operation === 'create' ? 'config.changed' : 'config.change-approved',
      subjectType: 'config',
      subjectId: key,
      site,
      before: { value: before },
      after: { value: doc.parsedValue, effectiveFrom: doc.effectiveFrom, change: doc.id },
    })
  } else if (operation === 'create' && doc.status === 'pending') {
    await recordAudit(req, {
      action: 'config.change-requested',
      subjectType: 'config',
      subjectId: key,
      site,
      after: { proposed: doc.parsedValue, change: doc.id },
    })
  } else if (
    operation === 'update' &&
    doc.status === 'rejected' &&
    previousDoc?.status === 'pending'
  ) {
    await recordAudit(req, {
      action: 'config.change-rejected',
      subjectType: 'config',
      subjectId: key,
      site,
      after: { change: doc.id },
    })
  }
  return doc
}

export const ConfigChanges: CollectionConfig = {
  slug: 'config-changes',
  admin: {
    useAsTitle: 'key',
    defaultColumns: ['key', 'site', 'value', 'status', 'requestedBy', 'decidedBy', 'createdAt'],
    description:
      'Change a configuration value. It takes effect without a deployment. A high-impact change waits for a second administrator: open it and set its status to approve or reject.',
  },
  access: {
    read: readConfig,
    create: requires('config.manage'),
    update: requires('config.manage'),
    delete: () => false,
  },
  hooks: { beforeValidate: [beforeValidate], afterChange: [afterChange] },
  defaultSort: '-createdAt',
  fields: [
    {
      name: 'key',
      type: 'select',
      required: true,
      index: true,
      options: CONFIG_KEY_NAMES.map((k) => ({
        label: `${CONFIG_KEYS[k].label}${CONFIG_KEYS[k].highImpact ? ' (high impact)' : ''}`,
        value: k,
      })),
      // What each value changes, read before saving (R-083).
      admin: { description: IMPACT_LIST },
    },
    {
      name: 'site',
      type: 'relationship',
      relationTo: 'sites',
      admin: { description: 'Empty: every site. Only keys that allow it may be set for one site.' },
    },
    {
      name: 'value',
      type: 'text',
      admin: { description: 'The new value, as text. Empty clears it.' },
    },
    // Set only by the hook, after the key's own type check; a plain string is a valid value here.
    { name: 'parsedValue', type: 'json', validate: () => true, admin: { hidden: true } },
    {
      name: 'effectiveFrom',
      type: 'date',
      admin: {
        date: { pickerAppearance: 'dayAndTime' },
        description: 'When it takes effect. Empty: at once (or at approval).',
      },
    },
    {
      name: 'status',
      type: 'select',
      required: true,
      defaultValue: 'pending',
      options: [
        { label: 'Waiting for a second administrator', value: 'pending' },
        { label: 'Approved and in force', value: 'applied' },
        { label: 'Rejected', value: 'rejected' },
      ],
    },
    { name: 'requestedBy', type: 'relationship', relationTo: 'users', admin: { readOnly: true } },
    { name: 'decidedBy', type: 'relationship', relationTo: 'users', admin: { readOnly: true } },
    { name: 'decidedAt', type: 'date', admin: { readOnly: true } },
  ],
}
