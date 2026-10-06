import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   CREATE TYPE "public"."enum_pages_kind" AS ENUM('page', 'programme');
  CREATE TYPE "public"."enum__pages_v_version_kind" AS ENUM('page', 'programme');
  CREATE TABLE "pages_programme_outcomes" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"text" varchar
  );
  
  CREATE TABLE "pages_blocks_programme_list" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"heading" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "_pages_v_version_programme_outcomes" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"text" varchar,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_pages_v_blocks_programme_list" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"heading" varchar,
  	"_uuid" varchar,
  	"block_name" varchar
  );
  
  ALTER TABLE "pages" ADD COLUMN "kind" "enum_pages_kind" DEFAULT 'page';
  ALTER TABLE "pages" ADD COLUMN "programme_age_range" varchar;
  ALTER TABLE "pages" ADD COLUMN "programme_year_range" varchar;
  ALTER TABLE "pages" ADD COLUMN "programme_curriculum" varchar;
  ALTER TABLE "pages" ADD COLUMN "programme_card_image_id" integer;
  ALTER TABLE "pages" ADD COLUMN "programme_order" numeric;
  ALTER TABLE "pages" ADD COLUMN "programme_call_to_action_label" varchar DEFAULT 'Apply for admission';
  ALTER TABLE "pages" ADD COLUMN "programme_call_to_action_href" varchar DEFAULT '/en/explore/admissions-page';
  ALTER TABLE "_pages_v" ADD COLUMN "version_kind" "enum__pages_v_version_kind" DEFAULT 'page';
  ALTER TABLE "_pages_v" ADD COLUMN "version_programme_age_range" varchar;
  ALTER TABLE "_pages_v" ADD COLUMN "version_programme_year_range" varchar;
  ALTER TABLE "_pages_v" ADD COLUMN "version_programme_curriculum" varchar;
  ALTER TABLE "_pages_v" ADD COLUMN "version_programme_card_image_id" integer;
  ALTER TABLE "_pages_v" ADD COLUMN "version_programme_order" numeric;
  ALTER TABLE "_pages_v" ADD COLUMN "version_programme_call_to_action_label" varchar DEFAULT 'Apply for admission';
  ALTER TABLE "_pages_v" ADD COLUMN "version_programme_call_to_action_href" varchar DEFAULT '/en/explore/admissions-page';
  ALTER TABLE "pages_programme_outcomes" ADD CONSTRAINT "pages_programme_outcomes_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_blocks_programme_list" ADD CONSTRAINT "pages_blocks_programme_list_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_version_programme_outcomes" ADD CONSTRAINT "_pages_v_version_programme_outcomes_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_programme_list" ADD CONSTRAINT "_pages_v_blocks_programme_list_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v"("id") ON DELETE cascade ON UPDATE no action;
  CREATE INDEX "pages_programme_outcomes_order_idx" ON "pages_programme_outcomes" USING btree ("_order");
  CREATE INDEX "pages_programme_outcomes_parent_id_idx" ON "pages_programme_outcomes" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_programme_list_order_idx" ON "pages_blocks_programme_list" USING btree ("_order");
  CREATE INDEX "pages_blocks_programme_list_parent_id_idx" ON "pages_blocks_programme_list" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_programme_list_path_idx" ON "pages_blocks_programme_list" USING btree ("_path");
  CREATE INDEX "_pages_v_version_programme_outcomes_order_idx" ON "_pages_v_version_programme_outcomes" USING btree ("_order");
  CREATE INDEX "_pages_v_version_programme_outcomes_parent_id_idx" ON "_pages_v_version_programme_outcomes" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_programme_list_order_idx" ON "_pages_v_blocks_programme_list" USING btree ("_order");
  CREATE INDEX "_pages_v_blocks_programme_list_parent_id_idx" ON "_pages_v_blocks_programme_list" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_programme_list_path_idx" ON "_pages_v_blocks_programme_list" USING btree ("_path");
  ALTER TABLE "pages" ADD CONSTRAINT "pages_programme_card_image_id_media_id_fk" FOREIGN KEY ("programme_card_image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_pages_v" ADD CONSTRAINT "_pages_v_version_programme_card_image_id_media_id_fk" FOREIGN KEY ("version_programme_card_image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  CREATE INDEX "pages_programme_programme_card_image_idx" ON "pages" USING btree ("programme_card_image_id");
  CREATE INDEX "_pages_v_version_programme_version_programme_card_image_idx" ON "_pages_v" USING btree ("version_programme_card_image_id");`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "pages_programme_outcomes" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "pages_blocks_programme_list" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_pages_v_version_programme_outcomes" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_pages_v_blocks_programme_list" DISABLE ROW LEVEL SECURITY;
  DROP TABLE "pages_programme_outcomes" CASCADE;
  DROP TABLE "pages_blocks_programme_list" CASCADE;
  DROP TABLE "_pages_v_version_programme_outcomes" CASCADE;
  DROP TABLE "_pages_v_blocks_programme_list" CASCADE;
  ALTER TABLE "pages" DROP CONSTRAINT "pages_programme_card_image_id_media_id_fk";
  
  ALTER TABLE "_pages_v" DROP CONSTRAINT "_pages_v_version_programme_card_image_id_media_id_fk";
  
  DROP INDEX "pages_programme_programme_card_image_idx";
  DROP INDEX "_pages_v_version_programme_version_programme_card_image_idx";
  ALTER TABLE "pages" DROP COLUMN "kind";
  ALTER TABLE "pages" DROP COLUMN "programme_age_range";
  ALTER TABLE "pages" DROP COLUMN "programme_year_range";
  ALTER TABLE "pages" DROP COLUMN "programme_curriculum";
  ALTER TABLE "pages" DROP COLUMN "programme_card_image_id";
  ALTER TABLE "pages" DROP COLUMN "programme_order";
  ALTER TABLE "pages" DROP COLUMN "programme_call_to_action_label";
  ALTER TABLE "pages" DROP COLUMN "programme_call_to_action_href";
  ALTER TABLE "_pages_v" DROP COLUMN "version_kind";
  ALTER TABLE "_pages_v" DROP COLUMN "version_programme_age_range";
  ALTER TABLE "_pages_v" DROP COLUMN "version_programme_year_range";
  ALTER TABLE "_pages_v" DROP COLUMN "version_programme_curriculum";
  ALTER TABLE "_pages_v" DROP COLUMN "version_programme_card_image_id";
  ALTER TABLE "_pages_v" DROP COLUMN "version_programme_order";
  ALTER TABLE "_pages_v" DROP COLUMN "version_programme_call_to_action_label";
  ALTER TABLE "_pages_v" DROP COLUMN "version_programme_call_to_action_href";
  DROP TYPE "public"."enum_pages_kind";
  DROP TYPE "public"."enum__pages_v_version_kind";`)
}
