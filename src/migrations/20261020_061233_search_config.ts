import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   ALTER TYPE "public"."enum_config_changes_key" ADD VALUE 'site.search.enabled';
  ALTER TYPE "public"."enum_config_values_key" ADD VALUE 'site.search.enabled';`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "config_changes" ALTER COLUMN "key" SET DATA TYPE text;
  DROP TYPE "public"."enum_config_changes_key";
  CREATE TYPE "public"."enum_config_changes_key" AS ENUM('site.operations-link.url', 'site.operations-link.label', 'notifications.review-reminder-hours', 'redirects.allowed-hosts', 'forms.rate-limit-per-hour');
  ALTER TABLE "config_changes" ALTER COLUMN "key" SET DATA TYPE "public"."enum_config_changes_key" USING "key"::"public"."enum_config_changes_key";
  ALTER TABLE "config_values" ALTER COLUMN "key" SET DATA TYPE text;
  DROP TYPE "public"."enum_config_values_key";
  CREATE TYPE "public"."enum_config_values_key" AS ENUM('site.operations-link.url', 'site.operations-link.label', 'notifications.review-reminder-hours', 'redirects.allowed-hosts', 'forms.rate-limit-per-hour');
  ALTER TABLE "config_values" ALTER COLUMN "key" SET DATA TYPE "public"."enum_config_values_key" USING "key"::"public"."enum_config_values_key";`)
}
