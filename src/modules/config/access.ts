// Author: M Azim Abdul Majeed | Assisted-by: Claude Code | Created: 2026-09-26T18:00Z | Version: 1
// Who may read configuration changes and values (F-023, R-042, D-023): a person holding
// config.manage on every site reads everything; a person holding it for some sites reads those
// sites' rows and the rows that apply to every site, never another site's (review of 2026-09-26,
// finding 3; the same boundary as src/collections/WorkflowEvents.ts).
import type { Access, Where } from 'payload'

import { userOf } from '../access/payload-access'
import { sitesFor } from '../access/policy'

export const readConfig: Access = ({ req }) => {
  const reach = sitesFor(userOf(req), 'config.manage')
  if (reach === 'all') return true
  if (reach.length === 0) return false
  return { or: [{ site: { in: reach } }, { site: { exists: false } }] } as Where
}
