// Author: M Azim Abdul Majeed | Assisted-by: Claude Code | Created: 2026-09-24T12:15Z | Version: 8 (2026-10-20: payment events and receipts append-only, D-098; the writer kept on the process)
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

// Kept on the process, not the module: the production server runs route handlers and pages in two
// module runtimes, and start-up runs once, in whichever is reached first (debugging of 2026-10-20).
const globalForAudit = globalThis as unknown as { iadpAuditPayload?: Payload }

/** Called once at start-up, so code outside a Payload request (Better Auth) can write events. */
export function registerAuditWriter(payload: Payload): void {
  globalForAudit.iadpAuditPayload = payload
}

/** The Payload instance registered at start-up, for code outside a Payload request. */
export function auditPayload(): Payload | undefined {
  return globalForAudit.iadpAuditPayload
}

/**
 * Records an event from outside a Payload request (sign-in, F-027), committed on its own. With
 * onceEvery, an event of the same action, subject and `after` values named in sameAfter within
 * that many milliseconds is not written again, so repeated failed attempts cannot flood the log
 * (as AuditEvents does for refusals). The check and the write are not atomic: two attempts at the
 * same instant may both be written, which only adds an entry, never loses one. Returns whether it
 * wrote. Nothing is written before start-up registered the writer.
 */
export async function recordAuditUnbound(
  input: AuditInput & { actor: number | null },
  options: { onceEvery?: number; sameAfter?: string[] } = {},
): Promise<boolean> {
  const payload = globalForAudit.iadpAuditPayload
  if (!payload) return false
  if (options.onceEvery) {
    const recent = await payload.count({
      collection: AUDIT_COLLECTION,
      where: {
        and: [
          { action: { equals: input.action } },
          input.subjectId == null
            ? { subjectId: { exists: false } }
            : { subjectId: { equals: String(input.subjectId) } },
          {
            occurredAt: {
              greater_than: new Date(Date.now() - options.onceEvery).toISOString(),
            },
          },
          ...(options.sameAfter ?? []).map((key) => ({
            [`after.${key}`]: { equals: (input.after ?? {})[key] ?? null },
          })),
        ],
      },
      overrideAccess: true,
    })
    if (recent.totalDocs > 0) return false
  }
  await payload.create({
    collection: AUDIT_COLLECTION,
    data: {
      occurredAt: new Date().toISOString(),
      actor: input.actor,
      actorLabel: input.actor != null ? `staff:${input.actor}` : 'system',
      action: input.action,
      subjectType: input.subjectType,
      subjectId: input.subjectId == null ? null : String(input.subjectId),
      site: typeof input.site === 'number' ? input.site : null,
      before: input.before ?? null,
      after: input.after ?? null,
    },
    overrideAccess: true,
  })
  return true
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
 * Tables that only ever gain rows (D-021, D-049): the audit log, the workflow history, the
 * configuration history (MG-006) and the outbox (MG-008).
 */
export const APPEND_ONLY_TABLES = [
  'audit_events',
  'workflow_events',
  'config_values',
  'outbox_messages',
  'outbox_attempts',
  'payment_events',
  'receipts',
  'order_events',
  'stock_adjustments',
] as const

/**
 * Makes the append-only tables append-only in the database: any UPDATE or DELETE raises an error.
 * Run at start-up; idempotent. Until the database roles of D-045 exist, these triggers are the
 * protection.
 */
export async function installAuditProtection(payload: Payload): Promise<void> {
  const pool = (payload.db as unknown as { pool?: { query: (sql: string) => Promise<unknown> } })
    .pool
  if (!pool) throw new Error('The audit protection needs the PostgreSQL adapter.')
  await pool.query(`
    CREATE OR REPLACE FUNCTION iadp_audit_events_append_only() RETURNS trigger AS $$
    BEGIN
      RAISE EXCEPTION '% is append-only (D-021, D-049)', TG_TABLE_NAME;
    END;
    $$ LANGUAGE plpgsql;
  `)
  for (const table of APPEND_ONLY_TABLES) {
    await pool.query(`
      DROP TRIGGER IF EXISTS ${table}_append_only ON ${table};
      CREATE TRIGGER ${table}_append_only BEFORE UPDATE OR DELETE ON ${table}
        FOR EACH ROW EXECUTE FUNCTION iadp_audit_events_append_only();
    `)
  }
}
