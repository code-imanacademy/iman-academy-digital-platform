// Author: M Azim Abdul Majeed | Assisted-by: Claude Code | Created: 2026-09-24T12:15Z | Version: 3 (2026-09-24T14:20Z: actor label without personal data, D-049)
// The audit module (F-027 core, D-021): append-only events, written only here, in the same
// transaction as the change they record (the caller passes its req). Sensitive values are never
// stored, only that they changed. The database refuses UPDATE and DELETE on the table, so not even
// a direct query can rewrite history (installAuditProtection). Retention: nothing is deleted until
// the owner sets it (U-013).
import type { Payload, PayloadRequest } from 'payload'

export const AUDIT_COLLECTION = 'audit-events'

export interface AuditInput {
  action: string
  subjectType: string
  subjectId?: string | number | null
  site?: string | number | null
  before?: Record<string, unknown> | null
  after?: Record<string, unknown> | null
}

/**
 * Records an event. By default it joins the caller's transaction, so it is kept only if the change
 * is. With independent: true it commits on its own: for refusals, whose operation is rolled back.
 */
export async function recordAudit(
  req: PayloadRequest,
  input: AuditInput,
  options: { independent?: boolean } = {},
): Promise<void> {
  const actor = req.user as { id?: number | string } | null | undefined
  await req.payload.create({
    collection: AUDIT_COLLECTION,
    data: {
      occurredAt: new Date().toISOString(),
      actor: typeof actor?.id === 'number' ? actor.id : null,
      // Who acted, without personal data (D-049): the actor link names the person to those who may
      // read accounts; the label only says staff or system.
      actorLabel: actor?.id != null ? `staff:${actor.id}` : 'system',
      action: input.action,
      subjectType: input.subjectType,
      subjectId: input.subjectId == null ? null : String(input.subjectId),
      site: typeof input.site === 'number' ? input.site : null,
      before: input.before ?? null,
      after: input.after ?? null,
    },
    overrideAccess: true,
    ...(options.independent ? {} : { req }),
  })
}

/** Marker stored instead of a personal value: the field changed, its value is not kept (D-049). */
export const PERSONAL_VALUE_NOT_STORED = '(personal: changed, value not stored)'

/**
 * The named fields that changed, before and after. Fields listed as personal (D-049: names,
 * addresses, anything about a person) are recorded only as changed, never with their values.
 */
export function changedFields(
  before: Record<string, unknown> | null | undefined,
  after: Record<string, unknown>,
  fields: readonly string[],
  personal: readonly string[] = [],
): { before: Record<string, unknown>; after: Record<string, unknown> } | null {
  const b: Record<string, unknown> = {}
  const a: Record<string, unknown> = {}
  for (const f of fields) {
    if (JSON.stringify(before?.[f] ?? null) !== JSON.stringify(after[f] ?? null)) {
      const hide = personal.includes(f)
      b[f] = hide ? PERSONAL_VALUE_NOT_STORED : (before?.[f] ?? null)
      a[f] = hide ? PERSONAL_VALUE_NOT_STORED : (after[f] ?? null)
    }
  }
  return Object.keys(a).length ? { before: b, after: a } : null
}

/**
 * Makes the audit table append-only in the database: any UPDATE or DELETE raises an error. Run at
 * start-up; idempotent. Until the database roles of D-045 exist, this trigger is the protection.
 */
export async function installAuditProtection(payload: Payload): Promise<void> {
  const pool = (payload.db as unknown as { pool?: { query: (sql: string) => Promise<unknown> } })
    .pool
  if (!pool) throw new Error('The audit protection needs the PostgreSQL adapter.')
  await pool.query(`
    CREATE OR REPLACE FUNCTION iadp_audit_events_append_only() RETURNS trigger AS $$
    BEGIN
      RAISE EXCEPTION 'audit events are append-only (D-021)';
    END;
    $$ LANGUAGE plpgsql;
    DROP TRIGGER IF EXISTS audit_events_append_only ON audit_events;
    CREATE TRIGGER audit_events_append_only BEFORE UPDATE OR DELETE ON audit_events
      FOR EACH ROW EXECUTE FUNCTION iadp_audit_events_append_only();
  `)
}
