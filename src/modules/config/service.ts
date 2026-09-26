// Author: M Azim Abdul Majeed | Assisted-by: Claude Code | Created: 2026-09-26T17:00Z | Version: 1
// The configuration service (F-023, D-020, R-083): the one way code reads a configuration value,
// and the one writer of stored values. Reads are cached for a short time and the cache is cleared
// on every change in this process, so a change takes effect without a deployment (R-004). Changes
// are made by people through the config-changes collection, which calls writeConfigValue.
import type { Payload, PayloadRequest } from 'payload'

import { CONFIG_KEYS, type ConfigKeyName, type ConfigValueOf } from './keys'
import { resolveConfig, type StoredValue } from './resolve'

export const CONFIG_VALUES = 'config-values'
export const CONFIG_CHANGES = 'config-changes'

/** Another process (a second web instance, the worker) sees a change within this time. */
const CACHE_MS = 30_000
const cache = new Map<string, { value: unknown; at: number }>()

export function clearConfigCache(): void {
  cache.clear()
}

async function storedValues(payload: Payload, key: ConfigKeyName): Promise<StoredValue[]> {
  const result = await payload.find({
    collection: CONFIG_VALUES,
    where: { key: { equals: key } },
    depth: 0,
    limit: 500,
    pagination: false,
    overrideAccess: true,
  })
  return result.docs as unknown as StoredValue[]
}

/** The value in force for a key, for one site or for every site. */
export async function getConfig<K extends ConfigKeyName>(
  payload: Payload,
  key: K,
  scope: { site?: number | string | null } = {},
): Promise<ConfigValueOf<K>> {
  const id = `${key}|${scope.site ?? ''}`
  const hit = cache.get(id)
  if (hit && Date.now() - hit.at < CACHE_MS) return hit.value as ConfigValueOf<K>
  const { value } = resolveConfig(key, await storedValues(payload, key), scope)
  cache.set(id, { value, at: Date.now() })
  return value as ConfigValueOf<K>
}

/** The value in force now, read fresh, for the audit record of a change. */
export async function currentConfig(
  payload: Payload,
  key: ConfigKeyName,
  site: number | string | null,
): Promise<unknown> {
  return resolveConfig(key, await storedValues(payload, key), { site }).value
}

/**
 * Stores a new version of a value, in the caller's transaction. Values are never updated or
 * deleted: the table only gains rows (MG-006, D-049), and the database refuses anything else.
 */
export async function writeConfigValue(
  req: PayloadRequest,
  input: {
    key: ConfigKeyName
    site: number | null
    value: unknown
    effectiveFrom: string
    change: number | string
    setBy: number | null
    approvedBy: number | null
  },
): Promise<void> {
  const parsed = CONFIG_KEYS[input.key].schema.safeParse(input.value)
  if (!parsed.success) throw new Error(`Refused an invalid value for ${input.key}.`)
  const previous = await req.payload.find({
    collection: CONFIG_VALUES,
    where: {
      and: [
        { key: { equals: input.key } },
        input.site == null ? { site: { exists: false } } : { site: { equals: input.site } },
      ],
    },
    sort: '-version',
    limit: 1,
    depth: 0,
    overrideAccess: true,
    req,
  })
  const version = ((previous.docs[0] as { version?: number } | undefined)?.version ?? 0) + 1
  await req.payload.create({
    collection: CONFIG_VALUES,
    data: {
      key: input.key,
      site: input.site,
      value: parsed.data as never,
      version,
      effectiveFrom: input.effectiveFrom,
      change: Number(input.change),
      setBy: input.setBy,
      approvedBy: input.approvedBy,
    },
    overrideAccess: true,
    req,
  })
  clearConfigCache()
}
