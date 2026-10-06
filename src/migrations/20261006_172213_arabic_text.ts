import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   CREATE TYPE "public"."enum_pages_blocks_arabic_text_kind" AS ENUM('arabic', 'quran');
  CREATE TYPE "public"."enum__pages_v_blocks_arabic_text_kind" AS ENUM('arabic', 'quran');
  CREATE TYPE "public"."enum_stories_blocks_arabic_text_kind" AS ENUM('arabic', 'quran');
  CREATE TYPE "public"."enum__stories_v_blocks_arabic_text_kind" AS ENUM('arabic', 'quran');
  CREATE TYPE "public"."enum_events_blocks_arabic_text_kind" AS ENUM('arabic', 'quran');
  CREATE TYPE "public"."enum__events_v_blocks_arabic_text_kind" AS ENUM('arabic', 'quran');
  CREATE TYPE "public"."enum_publications_blocks_arabic_text_kind" AS ENUM('arabic', 'quran');
  CREATE TYPE "public"."enum__publications_v_blocks_arabic_text_kind" AS ENUM('arabic', 'quran');
  CREATE TABLE "pages_blocks_arabic_text" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"text" varchar,
  	"kind" "enum_pages_blocks_arabic_text_kind" DEFAULT 'arabic',
  	"translation" varchar,
  	"reference" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "_pages_v_blocks_arabic_text" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"text" varchar,
  	"kind" "enum__pages_v_blocks_arabic_text_kind" DEFAULT 'arabic',
  	"translation" varchar,
  	"reference" varchar,
  	"_uuid" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "stories_blocks_arabic_text" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"text" varchar,
  	"kind" "enum_stories_blocks_arabic_text_kind" DEFAULT 'arabic',
  	"translation" varchar,
  	"reference" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "_stories_v_blocks_arabic_text" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"text" varchar,
  	"kind" "enum__stories_v_blocks_arabic_text_kind" DEFAULT 'arabic',
  	"translation" varchar,
  	"reference" varchar,
  	"_uuid" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "events_blocks_arabic_text" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"text" varchar,
  	"kind" "enum_events_blocks_arabic_text_kind" DEFAULT 'arabic',
  	"translation" varchar,
  	"reference" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "_events_v_blocks_arabic_text" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"text" varchar,
  	"kind" "enum__events_v_blocks_arabic_text_kind" DEFAULT 'arabic',
  	"translation" varchar,
  	"reference" varchar,
  	"_uuid" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "publications_blocks_arabic_text" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"text" varchar,
  	"kind" "enum_publications_blocks_arabic_text_kind" DEFAULT 'arabic',
  	"translation" varchar,
  	"reference" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "_publications_v_blocks_arabic_text" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"text" varchar,
  	"kind" "enum__publications_v_blocks_arabic_text_kind" DEFAULT 'arabic',
  	"translation" varchar,
  	"reference" varchar,
  	"_uuid" varchar,
  	"block_name" varchar
  );
  
  ALTER TABLE "pages_blocks_arabic_text" ADD CONSTRAINT "pages_blocks_arabic_text_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_arabic_text" ADD CONSTRAINT "_pages_v_blocks_arabic_text_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "stories_blocks_arabic_text" ADD CONSTRAINT "stories_blocks_arabic_text_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."stories"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_stories_v_blocks_arabic_text" ADD CONSTRAINT "_stories_v_blocks_arabic_text_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_stories_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "events_blocks_arabic_text" ADD CONSTRAINT "events_blocks_arabic_text_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."events"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_events_v_blocks_arabic_text" ADD CONSTRAINT "_events_v_blocks_arabic_text_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_events_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "publications_blocks_arabic_text" ADD CONSTRAINT "publications_blocks_arabic_text_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."publications"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_publications_v_blocks_arabic_text" ADD CONSTRAINT "_publications_v_blocks_arabic_text_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_publications_v"("id") ON DELETE cascade ON UPDATE no action;
  CREATE INDEX "pages_blocks_arabic_text_order_idx" ON "pages_blocks_arabic_text" USING btree ("_order");
  CREATE INDEX "pages_blocks_arabic_text_parent_id_idx" ON "pages_blocks_arabic_text" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_arabic_text_path_idx" ON "pages_blocks_arabic_text" USING btree ("_path");
  CREATE INDEX "_pages_v_blocks_arabic_text_order_idx" ON "_pages_v_blocks_arabic_text" USING btree ("_order");
  CREATE INDEX "_pages_v_blocks_arabic_text_parent_id_idx" ON "_pages_v_blocks_arabic_text" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_arabic_text_path_idx" ON "_pages_v_blocks_arabic_text" USING btree ("_path");
  CREATE INDEX "stories_blocks_arabic_text_order_idx" ON "stories_blocks_arabic_text" USING btree ("_order");
  CREATE INDEX "stories_blocks_arabic_text_parent_id_idx" ON "stories_blocks_arabic_text" USING btree ("_parent_id");
  CREATE INDEX "stories_blocks_arabic_text_path_idx" ON "stories_blocks_arabic_text" USING btree ("_path");
  CREATE INDEX "_stories_v_blocks_arabic_text_order_idx" ON "_stories_v_blocks_arabic_text" USING btree ("_order");
  CREATE INDEX "_stories_v_blocks_arabic_text_parent_id_idx" ON "_stories_v_blocks_arabic_text" USING btree ("_parent_id");
  CREATE INDEX "_stories_v_blocks_arabic_text_path_idx" ON "_stories_v_blocks_arabic_text" USING btree ("_path");
  CREATE INDEX "events_blocks_arabic_text_order_idx" ON "events_blocks_arabic_text" USING btree ("_order");
  CREATE INDEX "events_blocks_arabic_text_parent_id_idx" ON "events_blocks_arabic_text" USING btree ("_parent_id");
  CREATE INDEX "events_blocks_arabic_text_path_idx" ON "events_blocks_arabic_text" USING btree ("_path");
  CREATE INDEX "_events_v_blocks_arabic_text_order_idx" ON "_events_v_blocks_arabic_text" USING btree ("_order");
  CREATE INDEX "_events_v_blocks_arabic_text_parent_id_idx" ON "_events_v_blocks_arabic_text" USING btree ("_parent_id");
  CREATE INDEX "_events_v_blocks_arabic_text_path_idx" ON "_events_v_blocks_arabic_text" USING btree ("_path");
  CREATE INDEX "publications_blocks_arabic_text_order_idx" ON "publications_blocks_arabic_text" USING btree ("_order");
  CREATE INDEX "publications_blocks_arabic_text_parent_id_idx" ON "publications_blocks_arabic_text" USING btree ("_parent_id");
  CREATE INDEX "publications_blocks_arabic_text_path_idx" ON "publications_blocks_arabic_text" USING btree ("_path");
  CREATE INDEX "_publications_v_blocks_arabic_text_order_idx" ON "_publications_v_blocks_arabic_text" USING btree ("_order");
  CREATE INDEX "_publications_v_blocks_arabic_text_parent_id_idx" ON "_publications_v_blocks_arabic_text" USING btree ("_parent_id");
  CREATE INDEX "_publications_v_blocks_arabic_text_path_idx" ON "_publications_v_blocks_arabic_text" USING btree ("_path");`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   DROP TABLE "pages_blocks_arabic_text" CASCADE;
  DROP TABLE "_pages_v_blocks_arabic_text" CASCADE;
  DROP TABLE "stories_blocks_arabic_text" CASCADE;
  DROP TABLE "_stories_v_blocks_arabic_text" CASCADE;
  DROP TABLE "events_blocks_arabic_text" CASCADE;
  DROP TABLE "_events_v_blocks_arabic_text" CASCADE;
  DROP TABLE "publications_blocks_arabic_text" CASCADE;
  DROP TABLE "_publications_v_blocks_arabic_text" CASCADE;
  DROP TYPE "public"."enum_pages_blocks_arabic_text_kind";
  DROP TYPE "public"."enum__pages_v_blocks_arabic_text_kind";
  DROP TYPE "public"."enum_stories_blocks_arabic_text_kind";
  DROP TYPE "public"."enum__stories_v_blocks_arabic_text_kind";
  DROP TYPE "public"."enum_events_blocks_arabic_text_kind";
  DROP TYPE "public"."enum__events_v_blocks_arabic_text_kind";
  DROP TYPE "public"."enum_publications_blocks_arabic_text_kind";
  DROP TYPE "public"."enum__publications_v_blocks_arabic_text_kind";`)
}
