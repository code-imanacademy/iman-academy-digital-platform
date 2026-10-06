import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

import { ensureAccessDefaults, systemAdministratorRoleId } from '../modules/access/defaults'
import { recordAudit } from '../modules/audit/audit'

const ROLES_2026_09_24: Parameters<typeof ensureAccessDefaults>[2] = [
  {
    key: 'system-administrator',
    name: 'System administrator',
    description: 'Manages staff accounts, roles, sites, configuration and the audit log.',
    permissions: [
      'identity.users.manage',
      'identity.second-factor.reset',
      'access.roles.manage',
      'access.sites.manage',
      'audit.read',
      'config.manage',
    ],
    locked: true,
  },
  {
    key: 'content-contributor',
    name: 'Content contributor',
    description: 'Drafts pages, news and events, and uploads media.',
    permissions: ['cms.content.create', 'cms.content.edit', 'cms.media.manage'],
    locked: false,
  },
  {
    key: 'content-reviewer',
    name: 'Content reviewer',
    description: 'Reviews drafts submitted for review.',
    permissions: ['cms.content.review'],
    locked: false,
  },
  {
    key: 'publisher',
    name: 'Publisher',
    description: 'Publishes and schedules reviewed content, and changes menus and redirects.',
    permissions: ['cms.content.review', 'cms.content.publish', 'cms.navigation.manage'],
    locked: false,
  },
  {
    key: 'trust-content-editor',
    name: 'Trust content editor',
    description: 'Drafts content and uploads media. Assign it for the Trust site.',
    permissions: ['cms.content.create', 'cms.content.edit', 'cms.media.manage'],
    locked: false,
  },
]

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   CREATE TYPE "public"."enum_roles_permissions" AS ENUM('identity.users.manage', 'identity.second-factor.reset', 'access.roles.manage', 'access.sites.manage', 'audit.read', 'config.manage', 'cms.content.create', 'cms.content.edit', 'cms.content.review', 'cms.content.publish', 'cms.navigation.manage', 'cms.media.manage');
  CREATE TABLE "users_roles" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"role_id" integer NOT NULL,
  	"site_id" integer
  );
  
  CREATE TABLE "roles_permissions" (
  	"order" integer NOT NULL,
  	"parent_id" integer NOT NULL,
  	"value" "enum_roles_permissions",
  	"id" serial PRIMARY KEY NOT NULL
  );
  
  CREATE TABLE "roles" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"key" varchar NOT NULL,
  	"name" varchar NOT NULL,
  	"description" varchar,
  	"locked" boolean DEFAULT false,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "sites" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"key" varchar NOT NULL,
  	"name" varchar NOT NULL,
  	"domain" varchar,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "audit_events" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"occurred_at" timestamp(3) with time zone NOT NULL,
  	"actor_id" integer,
  	"actor_label" varchar NOT NULL,
  	"action" varchar NOT NULL,
  	"subject_type" varchar NOT NULL,
  	"subject_id" varchar,
  	"site_id" integer,
  	"before" jsonb,
  	"after" jsonb
  );
  
  ALTER TABLE "payload_locked_documents_rels" ADD COLUMN "roles_id" integer;
  ALTER TABLE "payload_locked_documents_rels" ADD COLUMN "sites_id" integer;
  ALTER TABLE "payload_locked_documents_rels" ADD COLUMN "audit_events_id" integer;
  ALTER TABLE "users_roles" ADD CONSTRAINT "users_roles_role_id_roles_id_fk" FOREIGN KEY ("role_id") REFERENCES "public"."roles"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "users_roles" ADD CONSTRAINT "users_roles_site_id_sites_id_fk" FOREIGN KEY ("site_id") REFERENCES "public"."sites"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "users_roles" ADD CONSTRAINT "users_roles_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "roles_permissions" ADD CONSTRAINT "roles_permissions_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."roles"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "audit_events" ADD CONSTRAINT "audit_events_actor_id_users_id_fk" FOREIGN KEY ("actor_id") REFERENCES "public"."users"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "audit_events" ADD CONSTRAINT "audit_events_site_id_sites_id_fk" FOREIGN KEY ("site_id") REFERENCES "public"."sites"("id") ON DELETE set null ON UPDATE no action;
  CREATE INDEX "users_roles_order_idx" ON "users_roles" USING btree ("_order");
  CREATE INDEX "users_roles_parent_id_idx" ON "users_roles" USING btree ("_parent_id");
  CREATE INDEX "users_roles_role_idx" ON "users_roles" USING btree ("role_id");
  CREATE INDEX "users_roles_site_idx" ON "users_roles" USING btree ("site_id");
  CREATE INDEX "roles_permissions_order_idx" ON "roles_permissions" USING btree ("order");
  CREATE INDEX "roles_permissions_parent_idx" ON "roles_permissions" USING btree ("parent_id");
  CREATE UNIQUE INDEX "roles_key_idx" ON "roles" USING btree ("key");
  CREATE INDEX "roles_updated_at_idx" ON "roles" USING btree ("updated_at");
  CREATE INDEX "roles_created_at_idx" ON "roles" USING btree ("created_at");
  CREATE UNIQUE INDEX "sites_key_idx" ON "sites" USING btree ("key");
  CREATE INDEX "sites_updated_at_idx" ON "sites" USING btree ("updated_at");
  CREATE INDEX "sites_created_at_idx" ON "sites" USING btree ("created_at");
  CREATE INDEX "audit_events_occurred_at_idx" ON "audit_events" USING btree ("occurred_at");
  CREATE INDEX "audit_events_actor_idx" ON "audit_events" USING btree ("actor_id");
  CREATE INDEX "audit_events_action_idx" ON "audit_events" USING btree ("action");
  CREATE INDEX "audit_events_subject_type_idx" ON "audit_events" USING btree ("subject_type");
  CREATE INDEX "audit_events_subject_id_idx" ON "audit_events" USING btree ("subject_id");
  CREATE INDEX "audit_events_site_idx" ON "audit_events" USING btree ("site_id");
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_roles_fk" FOREIGN KEY ("roles_id") REFERENCES "public"."roles"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_sites_fk" FOREIGN KEY ("sites_id") REFERENCES "public"."sites"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_audit_events_fk" FOREIGN KEY ("audit_events_id") REFERENCES "public"."audit_events"("id") ON DELETE cascade ON UPDATE no action;
  CREATE INDEX "payload_locked_documents_rels_roles_id_idx" ON "payload_locked_documents_rels" USING btree ("roles_id");
  CREATE INDEX "payload_locked_documents_rels_sites_id_idx" ON "payload_locked_documents_rels" USING btree ("sites_id");
  CREATE INDEX "payload_locked_documents_rels_audit_events_id_idx" ON "payload_locked_documents_rels" USING btree ("audit_events_id");`)

  // Hand-written (F-022): create the default sites and roles, then give every account that held
  // the interim system administrator flag (A-045) the system administrator role on every site,
  // before the flag is dropped. No account loses administration in the move.
  // The roles as they stood on 2026-09-24 (fda6846), not today's: a permission added later has no
  // enum value yet at this point, so a database built from empty failed here once F-028 added one
  // (found 2026-10-06). Roles added later are created at start-up (ensureAccessDefaults).
  await ensureAccessDefaults(payload, req, ROLES_2026_09_24)
  const adminRole = await systemAdministratorRoleId(payload, req)
  await db.execute(sql`
  INSERT INTO "users_roles" ("_order", "_parent_id", "id", "role_id", "site_id")
  SELECT 1, u."id", md5(random()::text || u."id"::text), ${adminRole}, NULL
  FROM "users" u
  WHERE u."system_administrator" = true
    AND NOT EXISTS (SELECT 1 FROM "users_roles" r WHERE r."_parent_id" = u."id" AND r."role_id" = ${adminRole})`)
  // Each promotion is audited like the same change made in the panel (R-048, review W2).
  const promoted = await db.execute(sql`SELECT "id" FROM "users" WHERE "system_administrator" = true`)
  for (const row of promoted.rows as Array<{ id: number }>) {
    await recordAudit(req, {
      action: 'user.update',
      subjectType: 'users',
      subjectId: row.id,
      before: { roles: 'interim system administrator flag (A-045)' },
      after: { roles: [{ role: adminRole, site: null }] },
    })
  }
  await db.execute(sql`ALTER TABLE "users" DROP COLUMN "system_administrator"`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  // Reordered by hand: the generated order dropped the tables first, which removes the foreign keys
  // that point at them, and then failed to drop those keys. The interim flag (A-045) is restored
  // from the system administrator role before the roles go, so no account loses administration in
  // the move back either. Proved up, down and up on a scratch database (2026-10-03).
  await db.execute(sql`
  ALTER TABLE "users" ADD COLUMN "system_administrator" boolean DEFAULT false;
  UPDATE "users" u SET "system_administrator" = true
  WHERE EXISTS (
    SELECT 1 FROM "users_roles" ur JOIN "roles" r ON r."id" = ur."role_id"
    WHERE ur."_parent_id" = u."id" AND r."key" = 'system-administrator'
  );
  ALTER TABLE "payload_locked_documents_rels" DROP CONSTRAINT "payload_locked_documents_rels_roles_fk";
  ALTER TABLE "payload_locked_documents_rels" DROP CONSTRAINT "payload_locked_documents_rels_sites_fk";
  ALTER TABLE "payload_locked_documents_rels" DROP CONSTRAINT "payload_locked_documents_rels_audit_events_fk";
  DROP INDEX "payload_locked_documents_rels_roles_id_idx";
  DROP INDEX "payload_locked_documents_rels_sites_id_idx";
  DROP INDEX "payload_locked_documents_rels_audit_events_id_idx";
  ALTER TABLE "payload_locked_documents_rels" DROP COLUMN "roles_id";
  ALTER TABLE "payload_locked_documents_rels" DROP COLUMN "sites_id";
  ALTER TABLE "payload_locked_documents_rels" DROP COLUMN "audit_events_id";
  DROP TABLE "users_roles" CASCADE;
  DROP TABLE "roles_permissions" CASCADE;
  DROP TABLE "roles" CASCADE;
  DROP TABLE "sites" CASCADE;
  DROP TABLE "audit_events" CASCADE;
  DROP TYPE "public"."enum_roles_permissions";`)
}
