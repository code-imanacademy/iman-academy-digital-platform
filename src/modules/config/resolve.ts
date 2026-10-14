// Author: M Azim Abdul Majeed | Assisted-by: Claude Code | Created: 2026-09-26T17:00Z | Version: 1
// Which stored configuration value is in force (F-023, D-020). Pure, so the rule is tested without
// a database: a value for the asked site wins over a value for every site; among those, the latest
// effective-from time not in the future wins, then the highest version. A stored value that no
// longer fits its key's type is skipped, never used: the default stays in force (fail closed).
import { CONFIG_KEYS, type ConfigKeyName } from './keys'

type Id = number | string

export interface StoredValue {
  key: string
  /** The site the value is limited to; empty means every site. */
  site?: { id: Id } | Id | null
  value: unknown
  version: number
  effectiveFrom: string | Date
}

const siteOf = (v: StoredValue): Id | null =>
  v.site == null ? null : typeof v.site === 'object' ? v.site.id : v.site

function latest(rows: StoredValue[], now: Date): StoredValue | undefined {
  return rows
    .filter((r) => new Date(r.effectiveFrom).getTime() <= now.getTime())
    .sort(
      (a, b) =>
        new Date(b.effectiveFrom).getTime() - new Date(a.effectiveFrom).getTime() ||
        b.version - a.version,
    )[0]
}

export function resolveConfig(
  key: ConfigKeyName,
  rows: StoredValue[],
  scope: { site?: Id | null } = {},
  now = new Date(),
): { value: unknown; source: 'site' | 'global' | 'default' } {
  const definition = CONFIG_KEYS[key]
  const valid = rows.filter((r) => r.key === key && definition.schema.safeParse(r.value).success)
  if (scope.site != null && definition.scope === 'global-or-site') {
    const own = latest(
      valid.filter((r) => String(siteOf(r)) === String(scope.site)),
      now,
    )
    if (own) return { value: own.value, source: 'site' }
  }
  const global = latest(
    valid.filter((r) => siteOf(r) == null),
    now,
  )
  if (global) return { value: global.value, source: 'global' }
  return { value: definition.defaultValue, source: 'default' }
}
