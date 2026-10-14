import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   CREATE TYPE "public"."enum_pages_blocks_people_list_list" AS ENUM('educators', 'leadership', 'board', 'trustees');
  CREATE TYPE "public"."enum__pages_v_blocks_people_list_list" AS ENUM('educators', 'leadership', 'board', 'trustees');
  CREATE TYPE "public"."enum_people_lists" AS ENUM('educators', 'leadership', 'board', 'trustees');
  CREATE TYPE "public"."enum_people_status" AS ENUM('draft', 'published');
  CREATE TYPE "public"."enum__people_v_version_lists" AS ENUM('educators', 'leadership', 'board', 'trustees');
  CREATE TYPE "public"."enum__people_v_version_status" AS ENUM('draft', 'published');
  CREATE TABLE "pages_blocks_people_list" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"heading" varchar,
  	"list" "enum_pages_blocks_people_list_list",
  	"block_name" varchar
  );
  
  CREATE TABLE "_pages_v_blocks_people_list" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"heading" varchar,
  	"list" "enum__pages_v_blocks_people_list_list",
  	"_uuid" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "people_lists" (
  	"order" integer NOT NULL,
  	"parent_id" integer NOT NULL,
  	"value" "enum_people_lists",
  	"id" serial PRIMARY KEY NOT NULL
  );
  
  CREATE TABLE "people" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"name" varchar,
  	"slug" varchar,
  	"site_id" integer,
  	"workflow_state" varchar DEFAULT 'draft',
  	"show_on_site" boolean DEFAULT false,
  	"order" numeric,
  	"role" varchar,
  	"department" varchar,
  	"biography" varchar,
  	"image_id" integer,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"_status" "enum_people_status" DEFAULT 'draft'
  );
  
  CREATE TABLE "_people_v_version_lists" (
  	"order" integer NOT NULL,
  	"parent_id" integer NOT NULL,
  	"value" "enum__people_v_version_lists",
  	"id" serial PRIMARY KEY NOT NULL
  );
  
  CREATE TABLE "_people_v" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"parent_id" integer,
  	"version_name" varchar,
  	"version_slug" varchar,
  	"version_site_id" integer,
  	"version_workflow_state" varchar DEFAULT 'draft',
  	"version_show_on_site" boolean DEFAULT false,
  	"version_order" numeric,
  	"version_role" varchar,
  	"version_department" varchar,
  	"version_biography" varchar,
  	"version_image_id" integer,
  	"version_updated_at" timestamp(3) with time zone,
  	"version_created_at" timestamp(3) with time zone,
  	"version__status" "enum__people_v_version_status" DEFAULT 'draft',
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"latest" boolean
  );
  
  ALTER TABLE "payload_locked_documents_rels" ADD COLUMN "people_id" integer;
  ALTER TABLE "pages_blocks_people_list" ADD CONSTRAINT "pages_blocks_people_list_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_people_list" ADD CONSTRAINT "_pages_v_blocks_people_list_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "people_lists" ADD CONSTRAINT "people_lists_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."people"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "people" ADD CONSTRAINT "people_site_id_sites_id_fk" FOREIGN KEY ("site_id") REFERENCES "public"."sites"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "people" ADD CONSTRAINT "people_image_id_media_id_fk" FOREIGN KEY ("image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_people_v_version_lists" ADD CONSTRAINT "_people_v_version_lists_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."_people_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_people_v" ADD CONSTRAINT "_people_v_parent_id_people_id_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."people"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_people_v" ADD CONSTRAINT "_people_v_version_site_id_sites_id_fk" FOREIGN KEY ("version_site_id") REFERENCES "public"."sites"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_people_v" ADD CONSTRAINT "_people_v_version_image_id_media_id_fk" FOREIGN KEY ("version_image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  CREATE INDEX "pages_blocks_people_list_order_idx" ON "pages_blocks_people_list" USING btree ("_order");
  CREATE INDEX "pages_blocks_people_list_parent_id_idx" ON "pages_blocks_people_list" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_people_list_path_idx" ON "pages_blocks_people_list" USING btree ("_path");
  CREATE INDEX "_pages_v_blocks_people_list_order_idx" ON "_pages_v_blocks_people_list" USING btree ("_order");
  CREATE INDEX "_pages_v_blocks_people_list_parent_id_idx" ON "_pages_v_blocks_people_list" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_people_list_path_idx" ON "_pages_v_blocks_people_list" USING btree ("_path");
  CREATE INDEX "people_lists_order_idx" ON "people_lists" USING btree ("order");
  CREATE INDEX "people_lists_parent_idx" ON "people_lists" USING btree ("parent_id");
  CREATE INDEX "people_slug_idx" ON "people" USING btree ("slug");
  CREATE INDEX "people_site_idx" ON "people" USING btree ("site_id");
  CREATE INDEX "people_workflow_state_idx" ON "people" USING btree ("workflow_state");
  CREATE INDEX "people_show_on_site_idx" ON "people" USING btree ("show_on_site");
  CREATE INDEX "people_image_idx" ON "people" USING btree ("image_id");
  CREATE INDEX "people_updated_at_idx" ON "people" USING btree ("updated_at");
  CREATE INDEX "people_created_at_idx" ON "people" USING btree ("created_at");
  CREATE INDEX "people__status_idx" ON "people" USING btree ("_status");
  CREATE UNIQUE INDEX "site_slug_4_idx" ON "people" USING btree ("site_id","slug");
  CREATE INDEX "_people_v_version_lists_order_idx" ON "_people_v_version_lists" USING btree ("order");
  CREATE INDEX "_people_v_version_lists_parent_idx" ON "_people_v_version_lists" USING btree ("parent_id");
  CREATE INDEX "_people_v_parent_idx" ON "_people_v" USING btree ("parent_id");
  CREATE INDEX "_people_v_version_version_slug_idx" ON "_people_v" USING btree ("version_slug");
  CREATE INDEX "_people_v_version_version_site_idx" ON "_people_v" USING btree ("version_site_id");
  CREATE INDEX "_people_v_version_version_workflow_state_idx" ON "_people_v" USING btree ("version_workflow_state");
  CREATE INDEX "_people_v_version_version_show_on_site_idx" ON "_people_v" USING btree ("version_show_on_site");
  CREATE INDEX "_people_v_version_version_image_idx" ON "_people_v" USING btree ("version_image_id");
  CREATE INDEX "_people_v_version_version_updated_at_idx" ON "_people_v" USING btree ("version_updated_at");
  CREATE INDEX "_people_v_version_version_created_at_idx" ON "_people_v" USING btree ("version_created_at");
  CREATE INDEX "_people_v_version_version__status_idx" ON "_people_v" USING btree ("version__status");
  CREATE INDEX "_people_v_created_at_idx" ON "_people_v" USING btree ("created_at");
  CREATE INDEX "_people_v_updated_at_idx" ON "_people_v" USING btree ("updated_at");
  CREATE INDEX "_people_v_latest_idx" ON "_people_v" USING btree ("latest");
  CREATE INDEX "version_site_version_slug_2_idx" ON "_people_v" USING btree ("version_site_id","version_slug");
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_people_fk" FOREIGN KEY ("people_id") REFERENCES "public"."people"("id") ON DELETE cascade ON UPDATE no action;
  CREATE INDEX "payload_locked_documents_rels_people_id_idx" ON "payload_locked_documents_rels" USING btree ("people_id");`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "pages_blocks_people_list" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_pages_v_blocks_people_list" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "people_lists" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "people" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_people_v_version_lists" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_people_v" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "payload_locked_documents_rels" DROP CONSTRAINT "payload_locked_documents_rels_people_fk";
  DROP INDEX "payload_locked_documents_rels_people_id_idx";
  ALTER TABLE "payload_locked_documents_rels" DROP COLUMN "people_id";
  DROP TABLE "pages_blocks_people_list" CASCADE;
  DROP TABLE "_pages_v_blocks_people_list" CASCADE;
  DROP TABLE "people_lists" CASCADE;
  DROP TABLE "people" CASCADE;
  DROP TABLE "_people_v_version_lists" CASCADE;
  DROP TABLE "_people_v" CASCADE;
  
  DROP TYPE "public"."enum_pages_blocks_people_list_list";
  DROP TYPE "public"."enum__pages_v_blocks_people_list_list";
  DROP TYPE "public"."enum_people_lists";
  DROP TYPE "public"."enum_people_status";
  DROP TYPE "public"."enum__people_v_version_lists";
  DROP TYPE "public"."enum__people_v_version_status";`)
}
