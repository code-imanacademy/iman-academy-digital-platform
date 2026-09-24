// Author: M Azim Abdul Majeed | Assisted-by: Claude Code | Created: 2026-09-24T13:45Z | Version: 2 (2026-09-24T14:20Z: the role itself is kept; the check fails loudly without the request transaction)
// The database keeps at least one active system administrator (F-022; review finding C2). The
// check in src/collections/Users.ts gives a clear message for single changes, but Payload's bulk
// update shares one transaction and keeps the documents that succeeded, and two requests at once
// can each see the other administrator still active. So the rule lives here too, as a constraint
// trigger checked at commit, after all of a transaction's changes. An advisory lock makes
// concurrent commits take turns: the second waits for the first, then sees its result.
//
// It fires only when a change could remove administration: an active user who held the role
// changes status, or a role assignment of the system administrator role on every site is removed.
// Tests that must build a state with no administrator set iadp.allow_no_administrator for their
// own transaction. Deleting or renaming the system administrator role is refused as well, by plain
// SQL too, because the rule finds the role by its key.
import { sql } from '@payloadcms/db-postgres'
import type { Payload, PayloadRequest } from 'payload'

import { SYSTEM_ADMINISTRATOR_ROLE } from './defaults'

/**
 * Runs the deferred check now, inside the request's transaction. Needed because the PostgreSQL
 * adapter of Payload 3.89 drops an error raised at commit (drizzle transactions/commitTransaction):
 * the database would roll the change back, yet Payload would report success. Checked here, the
 * error surfaces from the operation like any other, and the change is refused visibly.
 */
export async function checkAdministrationNow(req: PayloadRequest): Promise<void> {
  const adapter = req.payload.db as unknown as {
    sessions?: Record<string, { db: { execute: (q: unknown) => Promise<unknown> } }>
  }
  const id = req.transactionID instanceof Promise ? await req.transactionID : req.transactionID
  const session = id != null ? adapter.sessions?.[String(id)] : undefined
  // Without the request's own transaction the check would run elsewhere and prove nothing.
  if (!session) throw new Error('The last-administrator check needs the request transaction.')
  await session.db.execute(
    sql`SET CONSTRAINTS users_administration_remains, users_roles_administration_remains IMMEDIATE`,
  )
}

/** An arbitrary constant naming this lock for pg_advisory_xact_lock. */
const LOCK_KEY = 4205170001

export async function installAdministrationGuard(payload: Payload): Promise<void> {
  const pool = (payload.db as unknown as { pool?: { query: (sql: string) => Promise<unknown> } })
    .pool
  if (!pool) throw new Error('The administration guard needs the PostgreSQL adapter.')
  await pool.query(`
    CREATE OR REPLACE FUNCTION iadp_administration_remains() RETURNS trigger AS $$
    DECLARE
      admin_role integer;
    BEGIN
      IF current_setting('iadp.allow_no_administrator', true) = 'on' THEN
        RETURN NULL;
      END IF;
      SELECT id INTO admin_role FROM roles WHERE key = '${SYSTEM_ADMINISTRATOR_ROLE}';
      IF admin_role IS NULL THEN
        RETURN NULL;
      END IF;
      IF TG_TABLE_NAME = 'users_roles' THEN
        IF OLD.role_id IS DISTINCT FROM admin_role OR OLD.site_id IS NOT NULL THEN
          RETURN NULL;
        END IF;
      ELSIF NOT EXISTS (
        SELECT 1 FROM users_roles ur
        WHERE ur._parent_id = OLD.id AND ur.role_id = admin_role AND ur.site_id IS NULL
      ) THEN
        RETURN NULL;
      END IF;
      PERFORM pg_advisory_xact_lock(${LOCK_KEY});
      IF NOT EXISTS (
        SELECT 1 FROM users u
        JOIN users_roles ur ON ur._parent_id = u.id
        WHERE ur.role_id = admin_role AND ur.site_id IS NULL AND u.status = 'active'
      ) THEN
        RAISE EXCEPTION 'At least one active system administrator must remain.'
          USING ERRCODE = 'check_violation';
      END IF;
      RETURN NULL;
    END;
    $$ LANGUAGE plpgsql;

    -- The rule above finds the role by its key, so the role itself may not be deleted or renamed,
    -- through Payload or by plain SQL (review of F-022, re-review finding 3). Immediate, not
    -- deferred, so the refusal is never lost at commit (A-046).
    CREATE OR REPLACE FUNCTION iadp_administrator_role_kept() RETURNS trigger AS $$
    BEGIN
      IF current_setting('iadp.allow_no_administrator', true) = 'on' THEN
        RETURN COALESCE(NEW, OLD);
      END IF;
      IF OLD.key = '${SYSTEM_ADMINISTRATOR_ROLE}' AND (TG_OP = 'DELETE' OR NEW.key IS DISTINCT FROM OLD.key) THEN
        RAISE EXCEPTION 'The system administrator role cannot be deleted or renamed.'
          USING ERRCODE = 'check_violation';
      END IF;
      RETURN COALESCE(NEW, OLD);
    END;
    $$ LANGUAGE plpgsql;

    DROP TRIGGER IF EXISTS roles_administrator_role_kept ON roles;
    CREATE TRIGGER roles_administrator_role_kept
      BEFORE UPDATE OR DELETE ON roles
      FOR EACH ROW EXECUTE FUNCTION iadp_administrator_role_kept();

    DROP TRIGGER IF EXISTS users_administration_remains ON users;
    CREATE CONSTRAINT TRIGGER users_administration_remains
      AFTER UPDATE OF status OR DELETE ON users
      DEFERRABLE INITIALLY DEFERRED
      FOR EACH ROW WHEN (OLD.status = 'active')
      EXECUTE FUNCTION iadp_administration_remains();

    DROP TRIGGER IF EXISTS users_roles_administration_remains ON users_roles;
    CREATE CONSTRAINT TRIGGER users_roles_administration_remains
      AFTER UPDATE OR DELETE ON users_roles
      DEFERRABLE INITIALLY DEFERRED
      FOR EACH ROW
      EXECUTE FUNCTION iadp_administration_remains();
  `)
}
