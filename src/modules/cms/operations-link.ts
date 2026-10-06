// Author: M Azim Abdul Majeed | Assisted-by: Claude Code | Created: 2026-10-06T06:00Z | Version: 1
// The one link to the separate school operations application (F-033, R-093, D-006; AC-045). Its
// address and words are configuration values (src/modules/config/keys.ts), read through the
// configuration service, so a change takes effect without a deployment (R-004). No address means
// no link. Nothing from the operations application is shown here (R-007).
import type { Payload } from 'payload'

import { getConfig } from '../config/service'
import { isSafeHref } from './href'

export interface OperationsLink {
  href: string
  label: string
}

/** The words used while an address is set and no text is (a default, A-051, as U-010 recommends). */
export const OPERATIONS_LINK_DEFAULT_LABEL = 'Staff and parent portal'

/** The link to show, or null to show none. An address that is not safe shows none. */
export function toOperationsLink(
  url: string | null | undefined,
  label: string | null | undefined,
): OperationsLink | null {
  if (!url || !isSafeHref(url) || !url.startsWith('https://')) return null
  return { href: url, label: label?.trim() || OPERATIONS_LINK_DEFAULT_LABEL }
}

/** The link in force for one site: its own value where set, otherwise the value for every site. */
export async function operationsLink(
  payload: Payload,
  siteId: number | string,
): Promise<OperationsLink | null> {
  const [url, label] = await Promise.all([
    getConfig(payload, 'site.operations-link.url', { site: siteId }),
    getConfig(payload, 'site.operations-link.label', { site: siteId }),
  ])
  return toOperationsLink(url, label)
}
