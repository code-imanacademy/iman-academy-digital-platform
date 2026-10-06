import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   CREATE TYPE "public"."enum_forms_form_fields_type" AS ENUM('text', 'email', 'tel', 'textarea');
  CREATE TYPE "public"."enum_forms_status" AS ENUM('open', 'closed');
  CREATE TYPE "public"."enum_form_submissions_status" AS ENUM('new', 'handled');
  ALTER TYPE "public"."enum_roles_permissions" ADD VALUE 'cms.forms.manage';
  ALTER TYPE "public"."enum_roles_permissions" ADD VALUE 'enquiries.handle';
  ALTER TYPE "public"."enum_workflows_transitions_permission" ADD VALUE 'cms.forms.manage';
  ALTER TYPE "public"."enum_workflows_transitions_permission" ADD VALUE 'enquiries.handle';
  ALTER TYPE "public"."enum_config_changes_key" ADD VALUE 'forms.rate-limit-per-hour';
  ALTER TYPE "public"."enum_config_values_key" ADD VALUE 'forms.rate-limit-per-hour';
  CREATE TABLE "pages_blocks_form" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"form_id" integer,
  	"block_name" varchar
  );
  
  CREATE TABLE "_pages_v_blocks_form" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"form_id" integer,
  	"_uuid" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "forms_form_fields" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"label" varchar NOT NULL,
  	"name" varchar NOT NULL,
  	"type" "enum_forms_form_fields_type" DEFAULT 'text' NOT NULL,
  	"required" boolean DEFAULT false,
  	"max_length" numeric
  );
  
  CREATE TABLE "forms" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"title" varchar NOT NULL,
  	"key" varchar NOT NULL,
  	"status" "enum_forms_status" DEFAULT 'open' NOT NULL,
  	"site_id" integer NOT NULL,
  	"intro" varchar,
  	"confirmation" varchar DEFAULT 'Thank you. We have received your message and will reply soon.' NOT NULL,
  	"privacy_notice" varchar NOT NULL,
  	"notice_version" numeric DEFAULT 1,
  	"handler_role_id" integer NOT NULL,
  	"mailbox" varchar NOT NULL,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "form_submissions_answers" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"label" varchar NOT NULL,
  	"name" varchar NOT NULL,
  	"value" varchar
  );
  
  CREATE TABLE "form_submissions" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"form_title" varchar NOT NULL,
  	"status" "enum_form_submissions_status" DEFAULT 'new' NOT NULL,
  	"handled_by_id" integer,
  	"handled_at" timestamp(3) with time zone,
  	"form_id" integer NOT NULL,
  	"site_id" integer NOT NULL,
  	"notice_version" numeric NOT NULL,
  	"source_hash" varchar NOT NULL,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  ALTER TABLE "payload_locked_documents_rels" ADD COLUMN "forms_id" integer;
  ALTER TABLE "payload_locked_documents_rels" ADD COLUMN "form_submissions_id" integer;
  ALTER TABLE "pages_blocks_form" ADD CONSTRAINT "pages_blocks_form_form_id_forms_id_fk" FOREIGN KEY ("form_id") REFERENCES "public"."forms"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "pages_blocks_form" ADD CONSTRAINT "pages_blocks_form_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_form" ADD CONSTRAINT "_pages_v_blocks_form_form_id_forms_id_fk" FOREIGN KEY ("form_id") REFERENCES "public"."forms"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_form" ADD CONSTRAINT "_pages_v_blocks_form_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "forms_form_fields" ADD CONSTRAINT "forms_form_fields_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."forms"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "forms" ADD CONSTRAINT "forms_site_id_sites_id_fk" FOREIGN KEY ("site_id") REFERENCES "public"."sites"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "forms" ADD CONSTRAINT "forms_handler_role_id_roles_id_fk" FOREIGN KEY ("handler_role_id") REFERENCES "public"."roles"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "form_submissions_answers" ADD CONSTRAINT "form_submissions_answers_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."form_submissions"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "form_submissions" ADD CONSTRAINT "form_submissions_handled_by_id_users_id_fk" FOREIGN KEY ("handled_by_id") REFERENCES "public"."users"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "form_submissions" ADD CONSTRAINT "form_submissions_form_id_forms_id_fk" FOREIGN KEY ("form_id") REFERENCES "public"."forms"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "form_submissions" ADD CONSTRAINT "form_submissions_site_id_sites_id_fk" FOREIGN KEY ("site_id") REFERENCES "public"."sites"("id") ON DELETE set null ON UPDATE no action;
  CREATE INDEX "pages_blocks_form_order_idx" ON "pages_blocks_form" USING btree ("_order");
  CREATE INDEX "pages_blocks_form_parent_id_idx" ON "pages_blocks_form" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_form_path_idx" ON "pages_blocks_form" USING btree ("_path");
  CREATE INDEX "pages_blocks_form_form_idx" ON "pages_blocks_form" USING btree ("form_id");
  CREATE INDEX "_pages_v_blocks_form_order_idx" ON "_pages_v_blocks_form" USING btree ("_order");
  CREATE INDEX "_pages_v_blocks_form_parent_id_idx" ON "_pages_v_blocks_form" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_form_path_idx" ON "_pages_v_blocks_form" USING btree ("_path");
  CREATE INDEX "_pages_v_blocks_form_form_idx" ON "_pages_v_blocks_form" USING btree ("form_id");
  CREATE INDEX "forms_form_fields_order_idx" ON "forms_form_fields" USING btree ("_order");
  CREATE INDEX "forms_form_fields_parent_id_idx" ON "forms_form_fields" USING btree ("_parent_id");
  CREATE INDEX "forms_site_idx" ON "forms" USING btree ("site_id");
  CREATE INDEX "forms_handler_role_idx" ON "forms" USING btree ("handler_role_id");
  CREATE INDEX "forms_updated_at_idx" ON "forms" USING btree ("updated_at");
  CREATE INDEX "forms_created_at_idx" ON "forms" USING btree ("created_at");
  CREATE UNIQUE INDEX "site_key_idx" ON "forms" USING btree ("site_id","key");
  CREATE INDEX "form_submissions_answers_order_idx" ON "form_submissions_answers" USING btree ("_order");
  CREATE INDEX "form_submissions_answers_parent_id_idx" ON "form_submissions_answers" USING btree ("_parent_id");
  CREATE INDEX "form_submissions_handled_by_idx" ON "form_submissions" USING btree ("handled_by_id");
  CREATE INDEX "form_submissions_form_idx" ON "form_submissions" USING btree ("form_id");
  CREATE INDEX "form_submissions_site_idx" ON "form_submissions" USING btree ("site_id");
  CREATE INDEX "form_submissions_updated_at_idx" ON "form_submissions" USING btree ("updated_at");
  CREATE INDEX "form_submissions_created_at_idx" ON "form_submissions" USING btree ("created_at");
  CREATE INDEX "sourceHash_createdAt_idx" ON "form_submissions" USING btree ("source_hash","created_at");
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_forms_fk" FOREIGN KEY ("forms_id") REFERENCES "public"."forms"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_form_submissions_fk" FOREIGN KEY ("form_submissions_id") REFERENCES "public"."form_submissions"("id") ON DELETE cascade ON UPDATE no action;
  CREATE INDEX "payload_locked_documents_rels_forms_id_idx" ON "payload_locked_documents_rels" USING btree ("forms_id");
  CREATE INDEX "payload_locked_documents_rels_form_submissions_id_idx" ON "payload_locked_documents_rels" USING btree ("form_submissions_id");`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "pages_blocks_form" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_pages_v_blocks_form" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "forms_form_fields" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "forms" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "form_submissions_answers" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "form_submissions" DISABLE ROW LEVEL SECURITY;
  -- The foreign keys into these tables first, while the tables exist (found 2026-10-06).
  ALTER TABLE "payload_locked_documents_rels" DROP CONSTRAINT "payload_locked_documents_rels_forms_fk";
  ALTER TABLE "payload_locked_documents_rels" DROP CONSTRAINT "payload_locked_documents_rels_form_submissions_fk";
  DROP TABLE "pages_blocks_form" CASCADE;
  DROP TABLE "_pages_v_blocks_form" CASCADE;
  DROP TABLE "forms_form_fields" CASCADE;
  DROP TABLE "forms" CASCADE;
  DROP TABLE "form_submissions_answers" CASCADE;
  DROP TABLE "form_submissions" CASCADE;
  
  
  ALTER TABLE "roles_permissions" ALTER COLUMN "value" SET DATA TYPE text;
  -- Roles lose the two permissions this migration added, so the narrower type accepts every row.
  -- A forms rate-limit value, once set, stays: config_values is append-only (D-049), so going down
  -- past it is refused; staging rolls back by redeploying the previous image instead.
  DELETE FROM "roles_permissions" WHERE "value" IN ('cms.forms.manage', 'enquiries.handle');
  DROP TYPE "public"."enum_roles_permissions";
  CREATE TYPE "public"."enum_roles_permissions" AS ENUM('identity.users.manage', 'identity.second-factor.reset', 'access.roles.manage', 'access.sites.manage', 'audit.read', 'config.manage', 'cms.content.create', 'cms.content.edit', 'cms.content.review', 'cms.content.publish', 'cms.navigation.manage', 'cms.media.manage');
  ALTER TABLE "roles_permissions" ALTER COLUMN "value" SET DATA TYPE "public"."enum_roles_permissions" USING "value"::"public"."enum_roles_permissions";
  ALTER TABLE "workflows_transitions" ALTER COLUMN "permission" SET DATA TYPE text;
  DROP TYPE "public"."enum_workflows_transitions_permission";
  CREATE TYPE "public"."enum_workflows_transitions_permission" AS ENUM('identity.users.manage', 'identity.second-factor.reset', 'access.roles.manage', 'access.sites.manage', 'audit.read', 'config.manage', 'cms.content.create', 'cms.content.edit', 'cms.content.review', 'cms.content.publish', 'cms.navigation.manage', 'cms.media.manage');
  ALTER TABLE "workflows_transitions" ALTER COLUMN "permission" SET DATA TYPE "public"."enum_workflows_transitions_permission" USING "permission"::"public"."enum_workflows_transitions_permission";
  ALTER TABLE "config_changes" ALTER COLUMN "key" SET DATA TYPE text;
  DROP TYPE "public"."enum_config_changes_key";
  CREATE TYPE "public"."enum_config_changes_key" AS ENUM('site.operations-link.url', 'site.operations-link.label', 'notifications.review-reminder-hours', 'redirects.allowed-hosts');
  ALTER TABLE "config_changes" ALTER COLUMN "key" SET DATA TYPE "public"."enum_config_changes_key" USING "key"::"public"."enum_config_changes_key";
  ALTER TABLE "config_values" ALTER COLUMN "key" SET DATA TYPE text;
  DROP TYPE "public"."enum_config_values_key";
  CREATE TYPE "public"."enum_config_values_key" AS ENUM('site.operations-link.url', 'site.operations-link.label', 'notifications.review-reminder-hours', 'redirects.allowed-hosts');
  ALTER TABLE "config_values" ALTER COLUMN "key" SET DATA TYPE "public"."enum_config_values_key" USING "key"::"public"."enum_config_values_key";
  DROP INDEX "payload_locked_documents_rels_forms_id_idx";
  DROP INDEX "payload_locked_documents_rels_form_submissions_id_idx";
  ALTER TABLE "payload_locked_documents_rels" DROP COLUMN "forms_id";
  ALTER TABLE "payload_locked_documents_rels" DROP COLUMN "form_submissions_id";
  DROP TYPE "public"."enum_forms_form_fields_type";
  DROP TYPE "public"."enum_forms_status";
  DROP TYPE "public"."enum_form_submissions_status";`)
}
