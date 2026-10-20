import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   CREATE TYPE "public"."enum_payments_purpose" AS ENUM('donation', 'order');
  CREATE TYPE "public"."enum_payments_currency" AS ENUM('LKR');
  CREATE TYPE "public"."enum_payments_status" AS ENUM('created', 'pending', 'confirmed', 'failed', 'cancelled', 'refunded', 'exception');
  CREATE TYPE "public"."enum_payment_events_type" AS ENUM('created', 'checkout-started', 'pending', 'confirmed', 'failed', 'cancelled', 'refunded', 'mismatch', 'webhook-rejected', 'return-unverified', 'resolved');
  CREATE TYPE "public"."enum_payment_events_source" AS ENUM('service', 'webhook', 'verification', 'return', 'staff');
  CREATE TYPE "public"."enum_dev_gateway_charges_outcome" AS ENUM('open', 'pending', 'confirmed', 'failed', 'cancelled');
  CREATE TYPE "public"."enum_funds_blocks_arabic_text_kind" AS ENUM('arabic', 'quran');
  CREATE TYPE "public"."enum_funds_kind" AS ENUM('fund', 'campaign');
  CREATE TYPE "public"."enum_funds_classification" AS ENUM('unrestricted', 'restricted');
  CREATE TYPE "public"."enum_funds_currency" AS ENUM('LKR');
  CREATE TYPE "public"."enum_funds_status" AS ENUM('draft', 'published');
  CREATE TYPE "public"."enum__funds_v_blocks_arabic_text_kind" AS ENUM('arabic', 'quran');
  CREATE TYPE "public"."enum__funds_v_version_kind" AS ENUM('fund', 'campaign');
  CREATE TYPE "public"."enum__funds_v_version_classification" AS ENUM('unrestricted', 'restricted');
  CREATE TYPE "public"."enum__funds_v_version_currency" AS ENUM('LKR');
  CREATE TYPE "public"."enum__funds_v_version_status" AS ENUM('draft', 'published');
  CREATE TYPE "public"."enum_donations_currency" AS ENUM('LKR');
  CREATE TYPE "public"."enum_donations_status" AS ENUM('awaiting-payment', 'confirmed', 'refunded');
  ALTER TYPE "public"."enum_roles_permissions" ADD VALUE 'payments.read';
  ALTER TYPE "public"."enum_roles_permissions" ADD VALUE 'payments.manage';
  ALTER TYPE "public"."enum_roles_permissions" ADD VALUE 'fundraising.funds.manage';
  ALTER TYPE "public"."enum_roles_permissions" ADD VALUE 'fundraising.donations.read';
  ALTER TYPE "public"."enum_workflows_transitions_permission" ADD VALUE 'payments.read';
  ALTER TYPE "public"."enum_workflows_transitions_permission" ADD VALUE 'payments.manage';
  ALTER TYPE "public"."enum_workflows_transitions_permission" ADD VALUE 'fundraising.funds.manage';
  ALTER TYPE "public"."enum_workflows_transitions_permission" ADD VALUE 'fundraising.donations.read';
  ALTER TYPE "public"."enum_config_changes_key" ADD VALUE 'fundraising.max-donation-minor' BEFORE 'site.search.enabled';
  ALTER TYPE "public"."enum_config_values_key" ADD VALUE 'fundraising.max-donation-minor' BEFORE 'site.search.enabled';
  CREATE TABLE "legal_entities" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"key" varchar NOT NULL,
  	"name" varchar NOT NULL,
  	"site_id" integer NOT NULL,
  	"receipt_prefix" varchar NOT NULL,
  	"issuer_details" varchar,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "payments" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"reference" varchar NOT NULL,
  	"purpose" "enum_payments_purpose" NOT NULL,
  	"subject" varchar NOT NULL,
  	"entity_id" integer NOT NULL,
  	"site_id" integer NOT NULL,
  	"amount_minor" numeric NOT NULL,
  	"currency" "enum_payments_currency" NOT NULL,
  	"provider" varchar NOT NULL,
  	"status" "enum_payments_status" NOT NULL,
  	"description" varchar,
  	"result_url" varchar NOT NULL,
  	"checkout_url" varchar,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "payment_events" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"payment_id" integer,
  	"type" "enum_payment_events_type" NOT NULL,
  	"source" "enum_payment_events_source" NOT NULL,
  	"provider" varchar,
  	"provider_event_id" varchar,
  	"amount_minor" numeric,
  	"currency" varchar,
  	"detail" varchar,
  	"actor_id" integer,
  	"occurred_at" timestamp(3) with time zone NOT NULL
  );
  
  CREATE TABLE "dev_gateway_charges" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"reference" varchar NOT NULL,
  	"outcome" "enum_dev_gateway_charges_outcome" NOT NULL,
  	"amount_minor" numeric NOT NULL,
  	"currency" varchar NOT NULL,
  	"description" varchar,
  	"return_url" varchar NOT NULL,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "funds_blocks_rich_text" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"content" jsonb,
  	"block_name" varchar
  );
  
  CREATE TABLE "funds_blocks_image" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"image_id" integer,
  	"caption" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "funds_blocks_gallery" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"heading" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "funds_blocks_call_to_action" (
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
  
  CREATE TABLE "funds_blocks_quote" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"quote" varchar,
  	"attribution" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "funds_blocks_statistics_items" (
  	"_order" integer NOT NULL,
  	"_parent_id" varchar NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"value" varchar,
  	"label" varchar
  );
  
  CREATE TABLE "funds_blocks_statistics" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"heading" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "funds_blocks_arabic_text" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"text" varchar,
  	"kind" "enum_funds_blocks_arabic_text_kind" DEFAULT 'arabic',
  	"translation" varchar,
  	"reference" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "funds_suggested_amounts" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"amount_minor" numeric
  );
  
  CREATE TABLE "funds" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"title" varchar,
  	"slug" varchar,
  	"site_id" integer,
  	"entity_id" integer,
  	"workflow_state" varchar DEFAULT 'draft',
  	"kind" "enum_funds_kind" DEFAULT 'fund',
  	"classification" "enum_funds_classification" DEFAULT 'unrestricted',
  	"restricted_purpose" varchar,
  	"summary" varchar,
  	"image_id" integer,
  	"starts_at" timestamp(3) with time zone,
  	"ends_at" timestamp(3) with time zone,
  	"currency" "enum_funds_currency" DEFAULT 'LKR',
  	"accepting_donations" boolean DEFAULT true,
  	"show_target" boolean DEFAULT false,
  	"target_minor" numeric,
  	"minimum_minor" numeric DEFAULT 10000,
  	"order" numeric,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"_status" "enum_funds_status" DEFAULT 'draft'
  );
  
  CREATE TABLE "funds_rels" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer,
  	"parent_id" integer NOT NULL,
  	"path" varchar NOT NULL,
  	"media_id" integer
  );
  
  CREATE TABLE "_funds_v_blocks_rich_text" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"content" jsonb,
  	"_uuid" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "_funds_v_blocks_image" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"image_id" integer,
  	"caption" varchar,
  	"_uuid" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "_funds_v_blocks_gallery" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"heading" varchar,
  	"_uuid" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "_funds_v_blocks_call_to_action" (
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
  
  CREATE TABLE "_funds_v_blocks_quote" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"quote" varchar,
  	"attribution" varchar,
  	"_uuid" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "_funds_v_blocks_statistics_items" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"value" varchar,
  	"label" varchar,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_funds_v_blocks_statistics" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"heading" varchar,
  	"_uuid" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "_funds_v_blocks_arabic_text" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"text" varchar,
  	"kind" "enum__funds_v_blocks_arabic_text_kind" DEFAULT 'arabic',
  	"translation" varchar,
  	"reference" varchar,
  	"_uuid" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "_funds_v_version_suggested_amounts" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"amount_minor" numeric,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_funds_v" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"parent_id" integer,
  	"version_title" varchar,
  	"version_slug" varchar,
  	"version_site_id" integer,
  	"version_entity_id" integer,
  	"version_workflow_state" varchar DEFAULT 'draft',
  	"version_kind" "enum__funds_v_version_kind" DEFAULT 'fund',
  	"version_classification" "enum__funds_v_version_classification" DEFAULT 'unrestricted',
  	"version_restricted_purpose" varchar,
  	"version_summary" varchar,
  	"version_image_id" integer,
  	"version_starts_at" timestamp(3) with time zone,
  	"version_ends_at" timestamp(3) with time zone,
  	"version_currency" "enum__funds_v_version_currency" DEFAULT 'LKR',
  	"version_accepting_donations" boolean DEFAULT true,
  	"version_show_target" boolean DEFAULT false,
  	"version_target_minor" numeric,
  	"version_minimum_minor" numeric DEFAULT 10000,
  	"version_order" numeric,
  	"version_updated_at" timestamp(3) with time zone,
  	"version_created_at" timestamp(3) with time zone,
  	"version__status" "enum__funds_v_version_status" DEFAULT 'draft',
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"latest" boolean
  );
  
  CREATE TABLE "_funds_v_rels" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer,
  	"parent_id" integer NOT NULL,
  	"path" varchar NOT NULL,
  	"media_id" integer
  );
  
  CREATE TABLE "donations" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"reference" varchar NOT NULL,
  	"fund_id" integer NOT NULL,
  	"entity_id" integer NOT NULL,
  	"site_id" integer NOT NULL,
  	"amount_minor" numeric NOT NULL,
  	"currency" "enum_donations_currency" NOT NULL,
  	"status" "enum_donations_status" NOT NULL,
  	"donor_name" varchar NOT NULL,
  	"donor_email" varchar NOT NULL,
  	"recognition" boolean DEFAULT false,
  	"recognition_name" varchar,
  	"confirmed_at" timestamp(3) with time zone,
  	"source_hash" varchar,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "receipts" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"number" varchar NOT NULL,
  	"donation_id" integer NOT NULL,
  	"entity_id" integer NOT NULL,
  	"site_id" integer NOT NULL,
  	"amount_minor" numeric NOT NULL,
  	"currency" varchar NOT NULL,
  	"issued_at" timestamp(3) with time zone NOT NULL
  );
  
  ALTER TABLE "payload_locked_documents_rels" ADD COLUMN "legal_entities_id" integer;
  ALTER TABLE "payload_locked_documents_rels" ADD COLUMN "payments_id" integer;
  ALTER TABLE "payload_locked_documents_rels" ADD COLUMN "payment_events_id" integer;
  ALTER TABLE "payload_locked_documents_rels" ADD COLUMN "dev_gateway_charges_id" integer;
  ALTER TABLE "payload_locked_documents_rels" ADD COLUMN "funds_id" integer;
  ALTER TABLE "payload_locked_documents_rels" ADD COLUMN "donations_id" integer;
  ALTER TABLE "payload_locked_documents_rels" ADD COLUMN "receipts_id" integer;
  ALTER TABLE "legal_entities" ADD CONSTRAINT "legal_entities_site_id_sites_id_fk" FOREIGN KEY ("site_id") REFERENCES "public"."sites"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "payments" ADD CONSTRAINT "payments_entity_id_legal_entities_id_fk" FOREIGN KEY ("entity_id") REFERENCES "public"."legal_entities"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "payments" ADD CONSTRAINT "payments_site_id_sites_id_fk" FOREIGN KEY ("site_id") REFERENCES "public"."sites"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "payment_events" ADD CONSTRAINT "payment_events_payment_id_payments_id_fk" FOREIGN KEY ("payment_id") REFERENCES "public"."payments"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "payment_events" ADD CONSTRAINT "payment_events_actor_id_users_id_fk" FOREIGN KEY ("actor_id") REFERENCES "public"."users"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "funds_blocks_rich_text" ADD CONSTRAINT "funds_blocks_rich_text_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."funds"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "funds_blocks_image" ADD CONSTRAINT "funds_blocks_image_image_id_media_id_fk" FOREIGN KEY ("image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "funds_blocks_image" ADD CONSTRAINT "funds_blocks_image_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."funds"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "funds_blocks_gallery" ADD CONSTRAINT "funds_blocks_gallery_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."funds"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "funds_blocks_call_to_action" ADD CONSTRAINT "funds_blocks_call_to_action_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."funds"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "funds_blocks_quote" ADD CONSTRAINT "funds_blocks_quote_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."funds"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "funds_blocks_statistics_items" ADD CONSTRAINT "funds_blocks_statistics_items_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."funds_blocks_statistics"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "funds_blocks_statistics" ADD CONSTRAINT "funds_blocks_statistics_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."funds"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "funds_blocks_arabic_text" ADD CONSTRAINT "funds_blocks_arabic_text_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."funds"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "funds_suggested_amounts" ADD CONSTRAINT "funds_suggested_amounts_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."funds"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "funds" ADD CONSTRAINT "funds_site_id_sites_id_fk" FOREIGN KEY ("site_id") REFERENCES "public"."sites"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "funds" ADD CONSTRAINT "funds_entity_id_legal_entities_id_fk" FOREIGN KEY ("entity_id") REFERENCES "public"."legal_entities"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "funds" ADD CONSTRAINT "funds_image_id_media_id_fk" FOREIGN KEY ("image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "funds_rels" ADD CONSTRAINT "funds_rels_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."funds"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "funds_rels" ADD CONSTRAINT "funds_rels_media_fk" FOREIGN KEY ("media_id") REFERENCES "public"."media"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_funds_v_blocks_rich_text" ADD CONSTRAINT "_funds_v_blocks_rich_text_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_funds_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_funds_v_blocks_image" ADD CONSTRAINT "_funds_v_blocks_image_image_id_media_id_fk" FOREIGN KEY ("image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_funds_v_blocks_image" ADD CONSTRAINT "_funds_v_blocks_image_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_funds_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_funds_v_blocks_gallery" ADD CONSTRAINT "_funds_v_blocks_gallery_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_funds_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_funds_v_blocks_call_to_action" ADD CONSTRAINT "_funds_v_blocks_call_to_action_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_funds_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_funds_v_blocks_quote" ADD CONSTRAINT "_funds_v_blocks_quote_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_funds_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_funds_v_blocks_statistics_items" ADD CONSTRAINT "_funds_v_blocks_statistics_items_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_funds_v_blocks_statistics"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_funds_v_blocks_statistics" ADD CONSTRAINT "_funds_v_blocks_statistics_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_funds_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_funds_v_blocks_arabic_text" ADD CONSTRAINT "_funds_v_blocks_arabic_text_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_funds_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_funds_v_version_suggested_amounts" ADD CONSTRAINT "_funds_v_version_suggested_amounts_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_funds_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_funds_v" ADD CONSTRAINT "_funds_v_parent_id_funds_id_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."funds"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_funds_v" ADD CONSTRAINT "_funds_v_version_site_id_sites_id_fk" FOREIGN KEY ("version_site_id") REFERENCES "public"."sites"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_funds_v" ADD CONSTRAINT "_funds_v_version_entity_id_legal_entities_id_fk" FOREIGN KEY ("version_entity_id") REFERENCES "public"."legal_entities"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_funds_v" ADD CONSTRAINT "_funds_v_version_image_id_media_id_fk" FOREIGN KEY ("version_image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_funds_v_rels" ADD CONSTRAINT "_funds_v_rels_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."_funds_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_funds_v_rels" ADD CONSTRAINT "_funds_v_rels_media_fk" FOREIGN KEY ("media_id") REFERENCES "public"."media"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "donations" ADD CONSTRAINT "donations_fund_id_funds_id_fk" FOREIGN KEY ("fund_id") REFERENCES "public"."funds"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "donations" ADD CONSTRAINT "donations_entity_id_legal_entities_id_fk" FOREIGN KEY ("entity_id") REFERENCES "public"."legal_entities"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "donations" ADD CONSTRAINT "donations_site_id_sites_id_fk" FOREIGN KEY ("site_id") REFERENCES "public"."sites"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "receipts" ADD CONSTRAINT "receipts_donation_id_donations_id_fk" FOREIGN KEY ("donation_id") REFERENCES "public"."donations"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "receipts" ADD CONSTRAINT "receipts_entity_id_legal_entities_id_fk" FOREIGN KEY ("entity_id") REFERENCES "public"."legal_entities"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "receipts" ADD CONSTRAINT "receipts_site_id_sites_id_fk" FOREIGN KEY ("site_id") REFERENCES "public"."sites"("id") ON DELETE set null ON UPDATE no action;
  CREATE UNIQUE INDEX "legal_entities_key_idx" ON "legal_entities" USING btree ("key");
  CREATE UNIQUE INDEX "legal_entities_site_idx" ON "legal_entities" USING btree ("site_id");
  CREATE INDEX "legal_entities_updated_at_idx" ON "legal_entities" USING btree ("updated_at");
  CREATE INDEX "legal_entities_created_at_idx" ON "legal_entities" USING btree ("created_at");
  CREATE UNIQUE INDEX "payments_reference_idx" ON "payments" USING btree ("reference");
  CREATE INDEX "payments_subject_idx" ON "payments" USING btree ("subject");
  CREATE INDEX "payments_entity_idx" ON "payments" USING btree ("entity_id");
  CREATE INDEX "payments_site_idx" ON "payments" USING btree ("site_id");
  CREATE INDEX "payments_status_idx" ON "payments" USING btree ("status");
  CREATE INDEX "payments_updated_at_idx" ON "payments" USING btree ("updated_at");
  CREATE INDEX "payments_created_at_idx" ON "payments" USING btree ("created_at");
  CREATE INDEX "payment_events_payment_idx" ON "payment_events" USING btree ("payment_id");
  CREATE INDEX "payment_events_type_idx" ON "payment_events" USING btree ("type");
  CREATE UNIQUE INDEX "payment_events_provider_event_id_idx" ON "payment_events" USING btree ("provider_event_id");
  CREATE INDEX "payment_events_actor_idx" ON "payment_events" USING btree ("actor_id");
  CREATE UNIQUE INDEX "dev_gateway_charges_reference_idx" ON "dev_gateway_charges" USING btree ("reference");
  CREATE INDEX "dev_gateway_charges_updated_at_idx" ON "dev_gateway_charges" USING btree ("updated_at");
  CREATE INDEX "dev_gateway_charges_created_at_idx" ON "dev_gateway_charges" USING btree ("created_at");
  CREATE INDEX "funds_blocks_rich_text_order_idx" ON "funds_blocks_rich_text" USING btree ("_order");
  CREATE INDEX "funds_blocks_rich_text_parent_id_idx" ON "funds_blocks_rich_text" USING btree ("_parent_id");
  CREATE INDEX "funds_blocks_rich_text_path_idx" ON "funds_blocks_rich_text" USING btree ("_path");
  CREATE INDEX "funds_blocks_image_order_idx" ON "funds_blocks_image" USING btree ("_order");
  CREATE INDEX "funds_blocks_image_parent_id_idx" ON "funds_blocks_image" USING btree ("_parent_id");
  CREATE INDEX "funds_blocks_image_path_idx" ON "funds_blocks_image" USING btree ("_path");
  CREATE INDEX "funds_blocks_image_image_idx" ON "funds_blocks_image" USING btree ("image_id");
  CREATE INDEX "funds_blocks_gallery_order_idx" ON "funds_blocks_gallery" USING btree ("_order");
  CREATE INDEX "funds_blocks_gallery_parent_id_idx" ON "funds_blocks_gallery" USING btree ("_parent_id");
  CREATE INDEX "funds_blocks_gallery_path_idx" ON "funds_blocks_gallery" USING btree ("_path");
  CREATE INDEX "funds_blocks_call_to_action_order_idx" ON "funds_blocks_call_to_action" USING btree ("_order");
  CREATE INDEX "funds_blocks_call_to_action_parent_id_idx" ON "funds_blocks_call_to_action" USING btree ("_parent_id");
  CREATE INDEX "funds_blocks_call_to_action_path_idx" ON "funds_blocks_call_to_action" USING btree ("_path");
  CREATE INDEX "funds_blocks_quote_order_idx" ON "funds_blocks_quote" USING btree ("_order");
  CREATE INDEX "funds_blocks_quote_parent_id_idx" ON "funds_blocks_quote" USING btree ("_parent_id");
  CREATE INDEX "funds_blocks_quote_path_idx" ON "funds_blocks_quote" USING btree ("_path");
  CREATE INDEX "funds_blocks_statistics_items_order_idx" ON "funds_blocks_statistics_items" USING btree ("_order");
  CREATE INDEX "funds_blocks_statistics_items_parent_id_idx" ON "funds_blocks_statistics_items" USING btree ("_parent_id");
  CREATE INDEX "funds_blocks_statistics_order_idx" ON "funds_blocks_statistics" USING btree ("_order");
  CREATE INDEX "funds_blocks_statistics_parent_id_idx" ON "funds_blocks_statistics" USING btree ("_parent_id");
  CREATE INDEX "funds_blocks_statistics_path_idx" ON "funds_blocks_statistics" USING btree ("_path");
  CREATE INDEX "funds_blocks_arabic_text_order_idx" ON "funds_blocks_arabic_text" USING btree ("_order");
  CREATE INDEX "funds_blocks_arabic_text_parent_id_idx" ON "funds_blocks_arabic_text" USING btree ("_parent_id");
  CREATE INDEX "funds_blocks_arabic_text_path_idx" ON "funds_blocks_arabic_text" USING btree ("_path");
  CREATE INDEX "funds_suggested_amounts_order_idx" ON "funds_suggested_amounts" USING btree ("_order");
  CREATE INDEX "funds_suggested_amounts_parent_id_idx" ON "funds_suggested_amounts" USING btree ("_parent_id");
  CREATE INDEX "funds_slug_idx" ON "funds" USING btree ("slug");
  CREATE INDEX "funds_site_idx" ON "funds" USING btree ("site_id");
  CREATE INDEX "funds_entity_idx" ON "funds" USING btree ("entity_id");
  CREATE INDEX "funds_workflow_state_idx" ON "funds" USING btree ("workflow_state");
  CREATE INDEX "funds_image_idx" ON "funds" USING btree ("image_id");
  CREATE INDEX "funds_updated_at_idx" ON "funds" USING btree ("updated_at");
  CREATE INDEX "funds_created_at_idx" ON "funds" USING btree ("created_at");
  CREATE INDEX "funds__status_idx" ON "funds" USING btree ("_status");
  CREATE UNIQUE INDEX "site_slug_9_idx" ON "funds" USING btree ("site_id","slug");
  CREATE INDEX "funds_rels_order_idx" ON "funds_rels" USING btree ("order");
  CREATE INDEX "funds_rels_parent_idx" ON "funds_rels" USING btree ("parent_id");
  CREATE INDEX "funds_rels_path_idx" ON "funds_rels" USING btree ("path");
  CREATE INDEX "funds_rels_media_id_idx" ON "funds_rels" USING btree ("media_id");
  CREATE INDEX "_funds_v_blocks_rich_text_order_idx" ON "_funds_v_blocks_rich_text" USING btree ("_order");
  CREATE INDEX "_funds_v_blocks_rich_text_parent_id_idx" ON "_funds_v_blocks_rich_text" USING btree ("_parent_id");
  CREATE INDEX "_funds_v_blocks_rich_text_path_idx" ON "_funds_v_blocks_rich_text" USING btree ("_path");
  CREATE INDEX "_funds_v_blocks_image_order_idx" ON "_funds_v_blocks_image" USING btree ("_order");
  CREATE INDEX "_funds_v_blocks_image_parent_id_idx" ON "_funds_v_blocks_image" USING btree ("_parent_id");
  CREATE INDEX "_funds_v_blocks_image_path_idx" ON "_funds_v_blocks_image" USING btree ("_path");
  CREATE INDEX "_funds_v_blocks_image_image_idx" ON "_funds_v_blocks_image" USING btree ("image_id");
  CREATE INDEX "_funds_v_blocks_gallery_order_idx" ON "_funds_v_blocks_gallery" USING btree ("_order");
  CREATE INDEX "_funds_v_blocks_gallery_parent_id_idx" ON "_funds_v_blocks_gallery" USING btree ("_parent_id");
  CREATE INDEX "_funds_v_blocks_gallery_path_idx" ON "_funds_v_blocks_gallery" USING btree ("_path");
  CREATE INDEX "_funds_v_blocks_call_to_action_order_idx" ON "_funds_v_blocks_call_to_action" USING btree ("_order");
  CREATE INDEX "_funds_v_blocks_call_to_action_parent_id_idx" ON "_funds_v_blocks_call_to_action" USING btree ("_parent_id");
  CREATE INDEX "_funds_v_blocks_call_to_action_path_idx" ON "_funds_v_blocks_call_to_action" USING btree ("_path");
  CREATE INDEX "_funds_v_blocks_quote_order_idx" ON "_funds_v_blocks_quote" USING btree ("_order");
  CREATE INDEX "_funds_v_blocks_quote_parent_id_idx" ON "_funds_v_blocks_quote" USING btree ("_parent_id");
  CREATE INDEX "_funds_v_blocks_quote_path_idx" ON "_funds_v_blocks_quote" USING btree ("_path");
  CREATE INDEX "_funds_v_blocks_statistics_items_order_idx" ON "_funds_v_blocks_statistics_items" USING btree ("_order");
  CREATE INDEX "_funds_v_blocks_statistics_items_parent_id_idx" ON "_funds_v_blocks_statistics_items" USING btree ("_parent_id");
  CREATE INDEX "_funds_v_blocks_statistics_order_idx" ON "_funds_v_blocks_statistics" USING btree ("_order");
  CREATE INDEX "_funds_v_blocks_statistics_parent_id_idx" ON "_funds_v_blocks_statistics" USING btree ("_parent_id");
  CREATE INDEX "_funds_v_blocks_statistics_path_idx" ON "_funds_v_blocks_statistics" USING btree ("_path");
  CREATE INDEX "_funds_v_blocks_arabic_text_order_idx" ON "_funds_v_blocks_arabic_text" USING btree ("_order");
  CREATE INDEX "_funds_v_blocks_arabic_text_parent_id_idx" ON "_funds_v_blocks_arabic_text" USING btree ("_parent_id");
  CREATE INDEX "_funds_v_blocks_arabic_text_path_idx" ON "_funds_v_blocks_arabic_text" USING btree ("_path");
  CREATE INDEX "_funds_v_version_suggested_amounts_order_idx" ON "_funds_v_version_suggested_amounts" USING btree ("_order");
  CREATE INDEX "_funds_v_version_suggested_amounts_parent_id_idx" ON "_funds_v_version_suggested_amounts" USING btree ("_parent_id");
  CREATE INDEX "_funds_v_parent_idx" ON "_funds_v" USING btree ("parent_id");
  CREATE INDEX "_funds_v_version_version_slug_idx" ON "_funds_v" USING btree ("version_slug");
  CREATE INDEX "_funds_v_version_version_site_idx" ON "_funds_v" USING btree ("version_site_id");
  CREATE INDEX "_funds_v_version_version_entity_idx" ON "_funds_v" USING btree ("version_entity_id");
  CREATE INDEX "_funds_v_version_version_workflow_state_idx" ON "_funds_v" USING btree ("version_workflow_state");
  CREATE INDEX "_funds_v_version_version_image_idx" ON "_funds_v" USING btree ("version_image_id");
  CREATE INDEX "_funds_v_version_version_updated_at_idx" ON "_funds_v" USING btree ("version_updated_at");
  CREATE INDEX "_funds_v_version_version_created_at_idx" ON "_funds_v" USING btree ("version_created_at");
  CREATE INDEX "_funds_v_version_version__status_idx" ON "_funds_v" USING btree ("version__status");
  CREATE INDEX "_funds_v_created_at_idx" ON "_funds_v" USING btree ("created_at");
  CREATE INDEX "_funds_v_updated_at_idx" ON "_funds_v" USING btree ("updated_at");
  CREATE INDEX "_funds_v_latest_idx" ON "_funds_v" USING btree ("latest");
  CREATE INDEX "version_site_version_slug_7_idx" ON "_funds_v" USING btree ("version_site_id","version_slug");
  CREATE INDEX "_funds_v_rels_order_idx" ON "_funds_v_rels" USING btree ("order");
  CREATE INDEX "_funds_v_rels_parent_idx" ON "_funds_v_rels" USING btree ("parent_id");
  CREATE INDEX "_funds_v_rels_path_idx" ON "_funds_v_rels" USING btree ("path");
  CREATE INDEX "_funds_v_rels_media_id_idx" ON "_funds_v_rels" USING btree ("media_id");
  CREATE UNIQUE INDEX "donations_reference_idx" ON "donations" USING btree ("reference");
  CREATE INDEX "donations_fund_idx" ON "donations" USING btree ("fund_id");
  CREATE INDEX "donations_entity_idx" ON "donations" USING btree ("entity_id");
  CREATE INDEX "donations_site_idx" ON "donations" USING btree ("site_id");
  CREATE INDEX "donations_status_idx" ON "donations" USING btree ("status");
  CREATE INDEX "donations_source_hash_idx" ON "donations" USING btree ("source_hash");
  CREATE INDEX "donations_updated_at_idx" ON "donations" USING btree ("updated_at");
  CREATE INDEX "donations_created_at_idx" ON "donations" USING btree ("created_at");
  CREATE UNIQUE INDEX "receipts_number_idx" ON "receipts" USING btree ("number");
  CREATE UNIQUE INDEX "receipts_donation_idx" ON "receipts" USING btree ("donation_id");
  CREATE INDEX "receipts_entity_idx" ON "receipts" USING btree ("entity_id");
  CREATE INDEX "receipts_site_idx" ON "receipts" USING btree ("site_id");
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_legal_entities_fk" FOREIGN KEY ("legal_entities_id") REFERENCES "public"."legal_entities"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_payments_fk" FOREIGN KEY ("payments_id") REFERENCES "public"."payments"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_payment_events_fk" FOREIGN KEY ("payment_events_id") REFERENCES "public"."payment_events"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_dev_gateway_charges_fk" FOREIGN KEY ("dev_gateway_charges_id") REFERENCES "public"."dev_gateway_charges"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_funds_fk" FOREIGN KEY ("funds_id") REFERENCES "public"."funds"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_donations_fk" FOREIGN KEY ("donations_id") REFERENCES "public"."donations"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_receipts_fk" FOREIGN KEY ("receipts_id") REFERENCES "public"."receipts"("id") ON DELETE cascade ON UPDATE no action;
  CREATE INDEX "payload_locked_documents_rels_legal_entities_id_idx" ON "payload_locked_documents_rels" USING btree ("legal_entities_id");
  CREATE INDEX "payload_locked_documents_rels_payments_id_idx" ON "payload_locked_documents_rels" USING btree ("payments_id");
  CREATE INDEX "payload_locked_documents_rels_payment_events_id_idx" ON "payload_locked_documents_rels" USING btree ("payment_events_id");
  CREATE INDEX "payload_locked_documents_rels_dev_gateway_charges_id_idx" ON "payload_locked_documents_rels" USING btree ("dev_gateway_charges_id");
  CREATE INDEX "payload_locked_documents_rels_funds_id_idx" ON "payload_locked_documents_rels" USING btree ("funds_id");
  CREATE INDEX "payload_locked_documents_rels_donations_id_idx" ON "payload_locked_documents_rels" USING btree ("donations_id");
  CREATE INDEX "payload_locked_documents_rels_receipts_id_idx" ON "payload_locked_documents_rels" USING btree ("receipts_id");`)
  // Added by hand (D-098, R-107): an amount is a positive whole number of minor units in the
  // database too, whoever writes it. Payload's schema snapshot does not know CHECK constraints.
  await db.execute(sql`
  ALTER TABLE "payments" ADD CONSTRAINT "payments_amount_minor_whole" CHECK ("amount_minor" > 0 AND "amount_minor" = trunc("amount_minor"));
  ALTER TABLE "payment_events" ADD CONSTRAINT "payment_events_amount_minor_whole" CHECK ("amount_minor" IS NULL OR ("amount_minor" > 0 AND "amount_minor" = trunc("amount_minor")));
  ALTER TABLE "donations" ADD CONSTRAINT "donations_amount_minor_whole" CHECK ("amount_minor" > 0 AND "amount_minor" = trunc("amount_minor"));
  ALTER TABLE "receipts" ADD CONSTRAINT "receipts_amount_minor_whole" CHECK ("amount_minor" > 0 AND "amount_minor" = trunc("amount_minor"));`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "legal_entities" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "payments" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "payment_events" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "dev_gateway_charges" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "funds_blocks_rich_text" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "funds_blocks_image" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "funds_blocks_gallery" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "funds_blocks_call_to_action" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "funds_blocks_quote" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "funds_blocks_statistics_items" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "funds_blocks_statistics" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "funds_blocks_arabic_text" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "funds_suggested_amounts" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "funds" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "funds_rels" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_funds_v_blocks_rich_text" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_funds_v_blocks_image" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_funds_v_blocks_gallery" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_funds_v_blocks_call_to_action" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_funds_v_blocks_quote" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_funds_v_blocks_statistics_items" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_funds_v_blocks_statistics" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_funds_v_blocks_arabic_text" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_funds_v_version_suggested_amounts" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_funds_v" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_funds_v_rels" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "donations" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "receipts" DISABLE ROW LEVEL SECURITY;
  DROP TABLE "legal_entities" CASCADE;
  DROP TABLE "payments" CASCADE;
  DROP TABLE "payment_events" CASCADE;
  DROP TABLE "dev_gateway_charges" CASCADE;
  DROP TABLE "funds_blocks_rich_text" CASCADE;
  DROP TABLE "funds_blocks_image" CASCADE;
  DROP TABLE "funds_blocks_gallery" CASCADE;
  DROP TABLE "funds_blocks_call_to_action" CASCADE;
  DROP TABLE "funds_blocks_quote" CASCADE;
  DROP TABLE "funds_blocks_statistics_items" CASCADE;
  DROP TABLE "funds_blocks_statistics" CASCADE;
  DROP TABLE "funds_blocks_arabic_text" CASCADE;
  DROP TABLE "funds_suggested_amounts" CASCADE;
  DROP TABLE "funds" CASCADE;
  DROP TABLE "funds_rels" CASCADE;
  DROP TABLE "_funds_v_blocks_rich_text" CASCADE;
  DROP TABLE "_funds_v_blocks_image" CASCADE;
  DROP TABLE "_funds_v_blocks_gallery" CASCADE;
  DROP TABLE "_funds_v_blocks_call_to_action" CASCADE;
  DROP TABLE "_funds_v_blocks_quote" CASCADE;
  DROP TABLE "_funds_v_blocks_statistics_items" CASCADE;
  DROP TABLE "_funds_v_blocks_statistics" CASCADE;
  DROP TABLE "_funds_v_blocks_arabic_text" CASCADE;
  DROP TABLE "_funds_v_version_suggested_amounts" CASCADE;
  DROP TABLE "_funds_v" CASCADE;
  DROP TABLE "_funds_v_rels" CASCADE;
  DROP TABLE "donations" CASCADE;
  DROP TABLE "receipts" CASCADE;
  ALTER TABLE "payload_locked_documents_rels" DROP CONSTRAINT "payload_locked_documents_rels_legal_entities_fk";
  
  ALTER TABLE "payload_locked_documents_rels" DROP CONSTRAINT "payload_locked_documents_rels_payments_fk";
  
  ALTER TABLE "payload_locked_documents_rels" DROP CONSTRAINT "payload_locked_documents_rels_payment_events_fk";
  
  ALTER TABLE "payload_locked_documents_rels" DROP CONSTRAINT "payload_locked_documents_rels_dev_gateway_charges_fk";
  
  ALTER TABLE "payload_locked_documents_rels" DROP CONSTRAINT "payload_locked_documents_rels_funds_fk";
  
  ALTER TABLE "payload_locked_documents_rels" DROP CONSTRAINT "payload_locked_documents_rels_donations_fk";
  
  ALTER TABLE "payload_locked_documents_rels" DROP CONSTRAINT "payload_locked_documents_rels_receipts_fk";
  
  ALTER TABLE "roles_permissions" ALTER COLUMN "value" SET DATA TYPE text;
  DROP TYPE "public"."enum_roles_permissions";
  CREATE TYPE "public"."enum_roles_permissions" AS ENUM('identity.users.manage', 'identity.second-factor.reset', 'access.roles.manage', 'access.sites.manage', 'audit.read', 'config.manage', 'cms.content.create', 'cms.content.edit', 'cms.content.review', 'cms.content.publish', 'cms.navigation.manage', 'cms.media.manage', 'cms.forms.manage', 'enquiries.handle');
  ALTER TABLE "roles_permissions" ALTER COLUMN "value" SET DATA TYPE "public"."enum_roles_permissions" USING "value"::"public"."enum_roles_permissions";
  ALTER TABLE "workflows_transitions" ALTER COLUMN "permission" SET DATA TYPE text;
  DROP TYPE "public"."enum_workflows_transitions_permission";
  CREATE TYPE "public"."enum_workflows_transitions_permission" AS ENUM('identity.users.manage', 'identity.second-factor.reset', 'access.roles.manage', 'access.sites.manage', 'audit.read', 'config.manage', 'cms.content.create', 'cms.content.edit', 'cms.content.review', 'cms.content.publish', 'cms.navigation.manage', 'cms.media.manage', 'cms.forms.manage', 'enquiries.handle');
  ALTER TABLE "workflows_transitions" ALTER COLUMN "permission" SET DATA TYPE "public"."enum_workflows_transitions_permission" USING "permission"::"public"."enum_workflows_transitions_permission";
  ALTER TABLE "config_changes" ALTER COLUMN "key" SET DATA TYPE text;
  DROP TYPE "public"."enum_config_changes_key";
  CREATE TYPE "public"."enum_config_changes_key" AS ENUM('site.operations-link.url', 'site.operations-link.label', 'notifications.review-reminder-hours', 'redirects.allowed-hosts', 'forms.rate-limit-per-hour', 'site.search.enabled');
  ALTER TABLE "config_changes" ALTER COLUMN "key" SET DATA TYPE "public"."enum_config_changes_key" USING "key"::"public"."enum_config_changes_key";
  ALTER TABLE "config_values" ALTER COLUMN "key" SET DATA TYPE text;
  DROP TYPE "public"."enum_config_values_key";
  CREATE TYPE "public"."enum_config_values_key" AS ENUM('site.operations-link.url', 'site.operations-link.label', 'notifications.review-reminder-hours', 'redirects.allowed-hosts', 'forms.rate-limit-per-hour', 'site.search.enabled');
  ALTER TABLE "config_values" ALTER COLUMN "key" SET DATA TYPE "public"."enum_config_values_key" USING "key"::"public"."enum_config_values_key";
  DROP INDEX "payload_locked_documents_rels_legal_entities_id_idx";
  DROP INDEX "payload_locked_documents_rels_payments_id_idx";
  DROP INDEX "payload_locked_documents_rels_payment_events_id_idx";
  DROP INDEX "payload_locked_documents_rels_dev_gateway_charges_id_idx";
  DROP INDEX "payload_locked_documents_rels_funds_id_idx";
  DROP INDEX "payload_locked_documents_rels_donations_id_idx";
  DROP INDEX "payload_locked_documents_rels_receipts_id_idx";
  ALTER TABLE "payload_locked_documents_rels" DROP COLUMN "legal_entities_id";
  ALTER TABLE "payload_locked_documents_rels" DROP COLUMN "payments_id";
  ALTER TABLE "payload_locked_documents_rels" DROP COLUMN "payment_events_id";
  ALTER TABLE "payload_locked_documents_rels" DROP COLUMN "dev_gateway_charges_id";
  ALTER TABLE "payload_locked_documents_rels" DROP COLUMN "funds_id";
  ALTER TABLE "payload_locked_documents_rels" DROP COLUMN "donations_id";
  ALTER TABLE "payload_locked_documents_rels" DROP COLUMN "receipts_id";
  DROP TYPE "public"."enum_payments_purpose";
  DROP TYPE "public"."enum_payments_currency";
  DROP TYPE "public"."enum_payments_status";
  DROP TYPE "public"."enum_payment_events_type";
  DROP TYPE "public"."enum_payment_events_source";
  DROP TYPE "public"."enum_dev_gateway_charges_outcome";
  DROP TYPE "public"."enum_funds_blocks_arabic_text_kind";
  DROP TYPE "public"."enum_funds_kind";
  DROP TYPE "public"."enum_funds_classification";
  DROP TYPE "public"."enum_funds_currency";
  DROP TYPE "public"."enum_funds_status";
  DROP TYPE "public"."enum__funds_v_blocks_arabic_text_kind";
  DROP TYPE "public"."enum__funds_v_version_kind";
  DROP TYPE "public"."enum__funds_v_version_classification";
  DROP TYPE "public"."enum__funds_v_version_currency";
  DROP TYPE "public"."enum__funds_v_version_status";
  DROP TYPE "public"."enum_donations_currency";
  DROP TYPE "public"."enum_donations_status";`)
}
