import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   CREATE TYPE "public"."enum_publications_status" AS ENUM('draft', 'published');
  CREATE TYPE "public"."enum__publications_v_version_status" AS ENUM('draft', 'published');
  CREATE TABLE "pages_blocks_publication_list" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"heading" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "_pages_v_blocks_publication_list" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"heading" varchar,
  	"_uuid" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "publications_blocks_rich_text" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"content" jsonb,
  	"block_name" varchar
  );
  
  CREATE TABLE "publications_blocks_image" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"image_id" integer,
  	"caption" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "publications_blocks_gallery" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"heading" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "publications_blocks_call_to_action" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"heading" varchar,
  	"text" varchar,
  	"label" varchar,
  	"href" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "publications_blocks_quote" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"quote" varchar,
  	"attribution" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "publications_blocks_statistics_items" (
  	"_order" integer NOT NULL,
  	"_parent_id" varchar NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"value" varchar,
  	"label" varchar
  );
  
  CREATE TABLE "publications_blocks_statistics" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"heading" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "publications" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"title" varchar,
  	"slug" varchar,
  	"site_id" integer,
  	"workflow_state" varchar DEFAULT 'draft',
  	"authors" varchar,
  	"edition" varchar,
  	"isbn" varchar,
  	"year" numeric,
  	"cover_id" integer,
  	"summary" varchar,
  	"seo_meta_title" varchar,
  	"seo_meta_description" varchar,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"_status" "enum_publications_status" DEFAULT 'draft'
  );
  
  CREATE TABLE "publications_rels" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer,
  	"parent_id" integer NOT NULL,
  	"path" varchar NOT NULL,
  	"media_id" integer
  );
  
  CREATE TABLE "_publications_v_blocks_rich_text" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"content" jsonb,
  	"_uuid" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "_publications_v_blocks_image" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"image_id" integer,
  	"caption" varchar,
  	"_uuid" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "_publications_v_blocks_gallery" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"heading" varchar,
  	"_uuid" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "_publications_v_blocks_call_to_action" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"heading" varchar,
  	"text" varchar,
  	"label" varchar,
  	"href" varchar,
  	"_uuid" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "_publications_v_blocks_quote" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"quote" varchar,
  	"attribution" varchar,
  	"_uuid" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "_publications_v_blocks_statistics_items" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"value" varchar,
  	"label" varchar,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_publications_v_blocks_statistics" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"heading" varchar,
  	"_uuid" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "_publications_v" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"parent_id" integer,
  	"version_title" varchar,
  	"version_slug" varchar,
  	"version_site_id" integer,
  	"version_workflow_state" varchar DEFAULT 'draft',
  	"version_authors" varchar,
  	"version_edition" varchar,
  	"version_isbn" varchar,
  	"version_year" numeric,
  	"version_cover_id" integer,
  	"version_summary" varchar,
  	"version_seo_meta_title" varchar,
  	"version_seo_meta_description" varchar,
  	"version_updated_at" timestamp(3) with time zone,
  	"version_created_at" timestamp(3) with time zone,
  	"version__status" "enum__publications_v_version_status" DEFAULT 'draft',
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"latest" boolean
  );
  
  CREATE TABLE "_publications_v_rels" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer,
  	"parent_id" integer NOT NULL,
  	"path" varchar NOT NULL,
  	"media_id" integer
  );
  
  ALTER TABLE "payload_locked_documents_rels" ADD COLUMN "publications_id" integer;
  ALTER TABLE "pages_blocks_publication_list" ADD CONSTRAINT "pages_blocks_publication_list_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_publication_list" ADD CONSTRAINT "_pages_v_blocks_publication_list_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "publications_blocks_rich_text" ADD CONSTRAINT "publications_blocks_rich_text_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."publications"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "publications_blocks_image" ADD CONSTRAINT "publications_blocks_image_image_id_media_id_fk" FOREIGN KEY ("image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "publications_blocks_image" ADD CONSTRAINT "publications_blocks_image_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."publications"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "publications_blocks_gallery" ADD CONSTRAINT "publications_blocks_gallery_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."publications"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "publications_blocks_call_to_action" ADD CONSTRAINT "publications_blocks_call_to_action_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."publications"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "publications_blocks_quote" ADD CONSTRAINT "publications_blocks_quote_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."publications"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "publications_blocks_statistics_items" ADD CONSTRAINT "publications_blocks_statistics_items_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."publications_blocks_statistics"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "publications_blocks_statistics" ADD CONSTRAINT "publications_blocks_statistics_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."publications"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "publications" ADD CONSTRAINT "publications_site_id_sites_id_fk" FOREIGN KEY ("site_id") REFERENCES "public"."sites"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "publications" ADD CONSTRAINT "publications_cover_id_media_id_fk" FOREIGN KEY ("cover_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "publications_rels" ADD CONSTRAINT "publications_rels_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."publications"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "publications_rels" ADD CONSTRAINT "publications_rels_media_fk" FOREIGN KEY ("media_id") REFERENCES "public"."media"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_publications_v_blocks_rich_text" ADD CONSTRAINT "_publications_v_blocks_rich_text_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_publications_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_publications_v_blocks_image" ADD CONSTRAINT "_publications_v_blocks_image_image_id_media_id_fk" FOREIGN KEY ("image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_publications_v_blocks_image" ADD CONSTRAINT "_publications_v_blocks_image_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_publications_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_publications_v_blocks_gallery" ADD CONSTRAINT "_publications_v_blocks_gallery_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_publications_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_publications_v_blocks_call_to_action" ADD CONSTRAINT "_publications_v_blocks_call_to_action_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_publications_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_publications_v_blocks_quote" ADD CONSTRAINT "_publications_v_blocks_quote_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_publications_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_publications_v_blocks_statistics_items" ADD CONSTRAINT "_publications_v_blocks_statistics_items_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_publications_v_blocks_statistics"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_publications_v_blocks_statistics" ADD CONSTRAINT "_publications_v_blocks_statistics_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_publications_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_publications_v" ADD CONSTRAINT "_publications_v_parent_id_publications_id_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."publications"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_publications_v" ADD CONSTRAINT "_publications_v_version_site_id_sites_id_fk" FOREIGN KEY ("version_site_id") REFERENCES "public"."sites"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_publications_v" ADD CONSTRAINT "_publications_v_version_cover_id_media_id_fk" FOREIGN KEY ("version_cover_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_publications_v_rels" ADD CONSTRAINT "_publications_v_rels_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."_publications_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_publications_v_rels" ADD CONSTRAINT "_publications_v_rels_media_fk" FOREIGN KEY ("media_id") REFERENCES "public"."media"("id") ON DELETE cascade ON UPDATE no action;
  CREATE INDEX "pages_blocks_publication_list_order_idx" ON "pages_blocks_publication_list" USING btree ("_order");
  CREATE INDEX "pages_blocks_publication_list_parent_id_idx" ON "pages_blocks_publication_list" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_publication_list_path_idx" ON "pages_blocks_publication_list" USING btree ("_path");
  CREATE INDEX "_pages_v_blocks_publication_list_order_idx" ON "_pages_v_blocks_publication_list" USING btree ("_order");
  CREATE INDEX "_pages_v_blocks_publication_list_parent_id_idx" ON "_pages_v_blocks_publication_list" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_publication_list_path_idx" ON "_pages_v_blocks_publication_list" USING btree ("_path");
  CREATE INDEX "publications_blocks_rich_text_order_idx" ON "publications_blocks_rich_text" USING btree ("_order");
  CREATE INDEX "publications_blocks_rich_text_parent_id_idx" ON "publications_blocks_rich_text" USING btree ("_parent_id");
  CREATE INDEX "publications_blocks_rich_text_path_idx" ON "publications_blocks_rich_text" USING btree ("_path");
  CREATE INDEX "publications_blocks_image_order_idx" ON "publications_blocks_image" USING btree ("_order");
  CREATE INDEX "publications_blocks_image_parent_id_idx" ON "publications_blocks_image" USING btree ("_parent_id");
  CREATE INDEX "publications_blocks_image_path_idx" ON "publications_blocks_image" USING btree ("_path");
  CREATE INDEX "publications_blocks_image_image_idx" ON "publications_blocks_image" USING btree ("image_id");
  CREATE INDEX "publications_blocks_gallery_order_idx" ON "publications_blocks_gallery" USING btree ("_order");
  CREATE INDEX "publications_blocks_gallery_parent_id_idx" ON "publications_blocks_gallery" USING btree ("_parent_id");
  CREATE INDEX "publications_blocks_gallery_path_idx" ON "publications_blocks_gallery" USING btree ("_path");
  CREATE INDEX "publications_blocks_call_to_action_order_idx" ON "publications_blocks_call_to_action" USING btree ("_order");
  CREATE INDEX "publications_blocks_call_to_action_parent_id_idx" ON "publications_blocks_call_to_action" USING btree ("_parent_id");
  CREATE INDEX "publications_blocks_call_to_action_path_idx" ON "publications_blocks_call_to_action" USING btree ("_path");
  CREATE INDEX "publications_blocks_quote_order_idx" ON "publications_blocks_quote" USING btree ("_order");
  CREATE INDEX "publications_blocks_quote_parent_id_idx" ON "publications_blocks_quote" USING btree ("_parent_id");
  CREATE INDEX "publications_blocks_quote_path_idx" ON "publications_blocks_quote" USING btree ("_path");
  CREATE INDEX "publications_blocks_statistics_items_order_idx" ON "publications_blocks_statistics_items" USING btree ("_order");
  CREATE INDEX "publications_blocks_statistics_items_parent_id_idx" ON "publications_blocks_statistics_items" USING btree ("_parent_id");
  CREATE INDEX "publications_blocks_statistics_order_idx" ON "publications_blocks_statistics" USING btree ("_order");
  CREATE INDEX "publications_blocks_statistics_parent_id_idx" ON "publications_blocks_statistics" USING btree ("_parent_id");
  CREATE INDEX "publications_blocks_statistics_path_idx" ON "publications_blocks_statistics" USING btree ("_path");
  CREATE INDEX "publications_slug_idx" ON "publications" USING btree ("slug");
  CREATE INDEX "publications_site_idx" ON "publications" USING btree ("site_id");
  CREATE INDEX "publications_workflow_state_idx" ON "publications" USING btree ("workflow_state");
  CREATE INDEX "publications_cover_idx" ON "publications" USING btree ("cover_id");
  CREATE INDEX "publications_updated_at_idx" ON "publications" USING btree ("updated_at");
  CREATE INDEX "publications_created_at_idx" ON "publications" USING btree ("created_at");
  CREATE INDEX "publications__status_idx" ON "publications" USING btree ("_status");
  CREATE UNIQUE INDEX "site_slug_7_idx" ON "publications" USING btree ("site_id","slug");
  CREATE INDEX "publications_rels_order_idx" ON "publications_rels" USING btree ("order");
  CREATE INDEX "publications_rels_parent_idx" ON "publications_rels" USING btree ("parent_id");
  CREATE INDEX "publications_rels_path_idx" ON "publications_rels" USING btree ("path");
  CREATE INDEX "publications_rels_media_id_idx" ON "publications_rels" USING btree ("media_id");
  CREATE INDEX "_publications_v_blocks_rich_text_order_idx" ON "_publications_v_blocks_rich_text" USING btree ("_order");
  CREATE INDEX "_publications_v_blocks_rich_text_parent_id_idx" ON "_publications_v_blocks_rich_text" USING btree ("_parent_id");
  CREATE INDEX "_publications_v_blocks_rich_text_path_idx" ON "_publications_v_blocks_rich_text" USING btree ("_path");
  CREATE INDEX "_publications_v_blocks_image_order_idx" ON "_publications_v_blocks_image" USING btree ("_order");
  CREATE INDEX "_publications_v_blocks_image_parent_id_idx" ON "_publications_v_blocks_image" USING btree ("_parent_id");
  CREATE INDEX "_publications_v_blocks_image_path_idx" ON "_publications_v_blocks_image" USING btree ("_path");
  CREATE INDEX "_publications_v_blocks_image_image_idx" ON "_publications_v_blocks_image" USING btree ("image_id");
  CREATE INDEX "_publications_v_blocks_gallery_order_idx" ON "_publications_v_blocks_gallery" USING btree ("_order");
  CREATE INDEX "_publications_v_blocks_gallery_parent_id_idx" ON "_publications_v_blocks_gallery" USING btree ("_parent_id");
  CREATE INDEX "_publications_v_blocks_gallery_path_idx" ON "_publications_v_blocks_gallery" USING btree ("_path");
  CREATE INDEX "_publications_v_blocks_call_to_action_order_idx" ON "_publications_v_blocks_call_to_action" USING btree ("_order");
  CREATE INDEX "_publications_v_blocks_call_to_action_parent_id_idx" ON "_publications_v_blocks_call_to_action" USING btree ("_parent_id");
  CREATE INDEX "_publications_v_blocks_call_to_action_path_idx" ON "_publications_v_blocks_call_to_action" USING btree ("_path");
  CREATE INDEX "_publications_v_blocks_quote_order_idx" ON "_publications_v_blocks_quote" USING btree ("_order");
  CREATE INDEX "_publications_v_blocks_quote_parent_id_idx" ON "_publications_v_blocks_quote" USING btree ("_parent_id");
  CREATE INDEX "_publications_v_blocks_quote_path_idx" ON "_publications_v_blocks_quote" USING btree ("_path");
  CREATE INDEX "_publications_v_blocks_statistics_items_order_idx" ON "_publications_v_blocks_statistics_items" USING btree ("_order");
  CREATE INDEX "_publications_v_blocks_statistics_items_parent_id_idx" ON "_publications_v_blocks_statistics_items" USING btree ("_parent_id");
  CREATE INDEX "_publications_v_blocks_statistics_order_idx" ON "_publications_v_blocks_statistics" USING btree ("_order");
  CREATE INDEX "_publications_v_blocks_statistics_parent_id_idx" ON "_publications_v_blocks_statistics" USING btree ("_parent_id");
  CREATE INDEX "_publications_v_blocks_statistics_path_idx" ON "_publications_v_blocks_statistics" USING btree ("_path");
  CREATE INDEX "_publications_v_parent_idx" ON "_publications_v" USING btree ("parent_id");
  CREATE INDEX "_publications_v_version_version_slug_idx" ON "_publications_v" USING btree ("version_slug");
  CREATE INDEX "_publications_v_version_version_site_idx" ON "_publications_v" USING btree ("version_site_id");
  CREATE INDEX "_publications_v_version_version_workflow_state_idx" ON "_publications_v" USING btree ("version_workflow_state");
  CREATE INDEX "_publications_v_version_version_cover_idx" ON "_publications_v" USING btree ("version_cover_id");
  CREATE INDEX "_publications_v_version_version_updated_at_idx" ON "_publications_v" USING btree ("version_updated_at");
  CREATE INDEX "_publications_v_version_version_created_at_idx" ON "_publications_v" USING btree ("version_created_at");
  CREATE INDEX "_publications_v_version_version__status_idx" ON "_publications_v" USING btree ("version__status");
  CREATE INDEX "_publications_v_created_at_idx" ON "_publications_v" USING btree ("created_at");
  CREATE INDEX "_publications_v_updated_at_idx" ON "_publications_v" USING btree ("updated_at");
  CREATE INDEX "_publications_v_latest_idx" ON "_publications_v" USING btree ("latest");
  CREATE INDEX "version_site_version_slug_5_idx" ON "_publications_v" USING btree ("version_site_id","version_slug");
  CREATE INDEX "_publications_v_rels_order_idx" ON "_publications_v_rels" USING btree ("order");
  CREATE INDEX "_publications_v_rels_parent_idx" ON "_publications_v_rels" USING btree ("parent_id");
  CREATE INDEX "_publications_v_rels_path_idx" ON "_publications_v_rels" USING btree ("path");
  CREATE INDEX "_publications_v_rels_media_id_idx" ON "_publications_v_rels" USING btree ("media_id");
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_publications_fk" FOREIGN KEY ("publications_id") REFERENCES "public"."publications"("id") ON DELETE cascade ON UPDATE no action;
  CREATE INDEX "payload_locked_documents_rels_publications_id_idx" ON "payload_locked_documents_rels" USING btree ("publications_id");`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "pages_blocks_publication_list" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_pages_v_blocks_publication_list" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "publications_blocks_rich_text" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "publications_blocks_image" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "publications_blocks_gallery" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "publications_blocks_call_to_action" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "publications_blocks_quote" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "publications_blocks_statistics_items" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "publications_blocks_statistics" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "publications" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "publications_rels" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_publications_v_blocks_rich_text" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_publications_v_blocks_image" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_publications_v_blocks_gallery" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_publications_v_blocks_call_to_action" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_publications_v_blocks_quote" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_publications_v_blocks_statistics_items" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_publications_v_blocks_statistics" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_publications_v" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_publications_v_rels" DISABLE ROW LEVEL SECURITY;
  -- The foreign key into these tables first, while they exist (as in the forms migration).
  ALTER TABLE "payload_locked_documents_rels" DROP CONSTRAINT "payload_locked_documents_rels_publications_fk";
  DROP TABLE "pages_blocks_publication_list" CASCADE;
  DROP TABLE "_pages_v_blocks_publication_list" CASCADE;
  DROP TABLE "publications_blocks_rich_text" CASCADE;
  DROP TABLE "publications_blocks_image" CASCADE;
  DROP TABLE "publications_blocks_gallery" CASCADE;
  DROP TABLE "publications_blocks_call_to_action" CASCADE;
  DROP TABLE "publications_blocks_quote" CASCADE;
  DROP TABLE "publications_blocks_statistics_items" CASCADE;
  DROP TABLE "publications_blocks_statistics" CASCADE;
  DROP TABLE "publications" CASCADE;
  DROP TABLE "publications_rels" CASCADE;
  DROP TABLE "_publications_v_blocks_rich_text" CASCADE;
  DROP TABLE "_publications_v_blocks_image" CASCADE;
  DROP TABLE "_publications_v_blocks_gallery" CASCADE;
  DROP TABLE "_publications_v_blocks_call_to_action" CASCADE;
  DROP TABLE "_publications_v_blocks_quote" CASCADE;
  DROP TABLE "_publications_v_blocks_statistics_items" CASCADE;
  DROP TABLE "_publications_v_blocks_statistics" CASCADE;
  DROP TABLE "_publications_v" CASCADE;
  DROP TABLE "_publications_v_rels" CASCADE;
  
  DROP INDEX "payload_locked_documents_rels_publications_id_idx";
  ALTER TABLE "payload_locked_documents_rels" DROP COLUMN "publications_id";
  DROP TYPE "public"."enum_publications_status";
  DROP TYPE "public"."enum__publications_v_version_status";`)
}
