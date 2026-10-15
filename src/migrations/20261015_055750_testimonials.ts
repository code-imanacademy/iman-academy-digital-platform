import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   CREATE TYPE "public"."enum_testimonials_contributor_type" AS ENUM('parent', 'alumni', 'other');
  CREATE TYPE "public"."enum_testimonials_consent_state" AS ENUM('recorded', 'not-recorded', 'withdrawn');
  CREATE TYPE "public"."enum_testimonials_status" AS ENUM('draft', 'published');
  CREATE TYPE "public"."enum__testimonials_v_version_contributor_type" AS ENUM('parent', 'alumni', 'other');
  CREATE TYPE "public"."enum__testimonials_v_version_consent_state" AS ENUM('recorded', 'not-recorded', 'withdrawn');
  CREATE TYPE "public"."enum__testimonials_v_version_status" AS ENUM('draft', 'published');
  CREATE TABLE "pages_blocks_testimonial_list" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"heading" varchar,
  	"limit" numeric DEFAULT 24,
  	"block_name" varchar
  );
  
  CREATE TABLE "_pages_v_blocks_testimonial_list" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"heading" varchar,
  	"limit" numeric DEFAULT 24,
  	"_uuid" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "testimonials" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"quote" varchar,
  	"contributor_name" varchar,
  	"contributor_type" "enum_testimonials_contributor_type" DEFAULT 'parent',
  	"slug" varchar,
  	"site_id" integer,
  	"workflow_state" varchar DEFAULT 'draft',
  	"consent_state" "enum_testimonials_consent_state" DEFAULT 'not-recorded',
  	"consent_note" varchar,
  	"order" numeric,
  	"image_id" integer,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"_status" "enum_testimonials_status" DEFAULT 'draft'
  );
  
  CREATE TABLE "_testimonials_v" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"parent_id" integer,
  	"version_quote" varchar,
  	"version_contributor_name" varchar,
  	"version_contributor_type" "enum__testimonials_v_version_contributor_type" DEFAULT 'parent',
  	"version_slug" varchar,
  	"version_site_id" integer,
  	"version_workflow_state" varchar DEFAULT 'draft',
  	"version_consent_state" "enum__testimonials_v_version_consent_state" DEFAULT 'not-recorded',
  	"version_consent_note" varchar,
  	"version_order" numeric,
  	"version_image_id" integer,
  	"version_updated_at" timestamp(3) with time zone,
  	"version_created_at" timestamp(3) with time zone,
  	"version__status" "enum__testimonials_v_version_status" DEFAULT 'draft',
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"latest" boolean
  );
  
  ALTER TABLE "payload_locked_documents_rels" ADD COLUMN "testimonials_id" integer;
  ALTER TABLE "pages_blocks_testimonial_list" ADD CONSTRAINT "pages_blocks_testimonial_list_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_testimonial_list" ADD CONSTRAINT "_pages_v_blocks_testimonial_list_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "testimonials" ADD CONSTRAINT "testimonials_site_id_sites_id_fk" FOREIGN KEY ("site_id") REFERENCES "public"."sites"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "testimonials" ADD CONSTRAINT "testimonials_image_id_media_id_fk" FOREIGN KEY ("image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_testimonials_v" ADD CONSTRAINT "_testimonials_v_parent_id_testimonials_id_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."testimonials"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_testimonials_v" ADD CONSTRAINT "_testimonials_v_version_site_id_sites_id_fk" FOREIGN KEY ("version_site_id") REFERENCES "public"."sites"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_testimonials_v" ADD CONSTRAINT "_testimonials_v_version_image_id_media_id_fk" FOREIGN KEY ("version_image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  CREATE INDEX "pages_blocks_testimonial_list_order_idx" ON "pages_blocks_testimonial_list" USING btree ("_order");
  CREATE INDEX "pages_blocks_testimonial_list_parent_id_idx" ON "pages_blocks_testimonial_list" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_testimonial_list_path_idx" ON "pages_blocks_testimonial_list" USING btree ("_path");
  CREATE INDEX "_pages_v_blocks_testimonial_list_order_idx" ON "_pages_v_blocks_testimonial_list" USING btree ("_order");
  CREATE INDEX "_pages_v_blocks_testimonial_list_parent_id_idx" ON "_pages_v_blocks_testimonial_list" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_testimonial_list_path_idx" ON "_pages_v_blocks_testimonial_list" USING btree ("_path");
  CREATE INDEX "testimonials_slug_idx" ON "testimonials" USING btree ("slug");
  CREATE INDEX "testimonials_site_idx" ON "testimonials" USING btree ("site_id");
  CREATE INDEX "testimonials_workflow_state_idx" ON "testimonials" USING btree ("workflow_state");
  CREATE INDEX "testimonials_consent_state_idx" ON "testimonials" USING btree ("consent_state");
  CREATE INDEX "testimonials_image_idx" ON "testimonials" USING btree ("image_id");
  CREATE INDEX "testimonials_updated_at_idx" ON "testimonials" USING btree ("updated_at");
  CREATE INDEX "testimonials_created_at_idx" ON "testimonials" USING btree ("created_at");
  CREATE INDEX "testimonials__status_idx" ON "testimonials" USING btree ("_status");
  CREATE UNIQUE INDEX "site_slug_8_idx" ON "testimonials" USING btree ("site_id","slug");
  CREATE INDEX "_testimonials_v_parent_idx" ON "_testimonials_v" USING btree ("parent_id");
  CREATE INDEX "_testimonials_v_version_version_slug_idx" ON "_testimonials_v" USING btree ("version_slug");
  CREATE INDEX "_testimonials_v_version_version_site_idx" ON "_testimonials_v" USING btree ("version_site_id");
  CREATE INDEX "_testimonials_v_version_version_workflow_state_idx" ON "_testimonials_v" USING btree ("version_workflow_state");
  CREATE INDEX "_testimonials_v_version_version_consent_state_idx" ON "_testimonials_v" USING btree ("version_consent_state");
  CREATE INDEX "_testimonials_v_version_version_image_idx" ON "_testimonials_v" USING btree ("version_image_id");
  CREATE INDEX "_testimonials_v_version_version_updated_at_idx" ON "_testimonials_v" USING btree ("version_updated_at");
  CREATE INDEX "_testimonials_v_version_version_created_at_idx" ON "_testimonials_v" USING btree ("version_created_at");
  CREATE INDEX "_testimonials_v_version_version__status_idx" ON "_testimonials_v" USING btree ("version__status");
  CREATE INDEX "_testimonials_v_created_at_idx" ON "_testimonials_v" USING btree ("created_at");
  CREATE INDEX "_testimonials_v_updated_at_idx" ON "_testimonials_v" USING btree ("updated_at");
  CREATE INDEX "_testimonials_v_latest_idx" ON "_testimonials_v" USING btree ("latest");
  CREATE INDEX "version_site_version_slug_6_idx" ON "_testimonials_v" USING btree ("version_site_id","version_slug");
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_testimonials_fk" FOREIGN KEY ("testimonials_id") REFERENCES "public"."testimonials"("id") ON DELETE cascade ON UPDATE no action;
  CREATE INDEX "payload_locked_documents_rels_testimonials_id_idx" ON "payload_locked_documents_rels" USING btree ("testimonials_id");`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "payload_locked_documents_rels" DROP CONSTRAINT "payload_locked_documents_rels_testimonials_fk";
  ALTER TABLE "pages_blocks_testimonial_list" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_pages_v_blocks_testimonial_list" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "testimonials" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_testimonials_v" DISABLE ROW LEVEL SECURITY;
  DROP TABLE "pages_blocks_testimonial_list" CASCADE;
  DROP TABLE "_pages_v_blocks_testimonial_list" CASCADE;
  DROP TABLE "testimonials" CASCADE;
  DROP TABLE "_testimonials_v" CASCADE;
  
  DROP INDEX "payload_locked_documents_rels_testimonials_id_idx";
  ALTER TABLE "payload_locked_documents_rels" DROP COLUMN "testimonials_id";
  DROP TYPE "public"."enum_testimonials_contributor_type";
  DROP TYPE "public"."enum_testimonials_consent_state";
  DROP TYPE "public"."enum_testimonials_status";
  DROP TYPE "public"."enum__testimonials_v_version_contributor_type";
  DROP TYPE "public"."enum__testimonials_v_version_consent_state";
  DROP TYPE "public"."enum__testimonials_v_version_status";`)
}
