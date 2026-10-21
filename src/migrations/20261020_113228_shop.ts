import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   CREATE TYPE "public"."enum_products_blocks_arabic_text_kind" AS ENUM('arabic', 'quran');
  CREATE TYPE "public"."enum_products_currency" AS ENUM('LKR');
  CREATE TYPE "public"."enum_products_stock_mode" AS ENUM('tracked', 'untracked');
  CREATE TYPE "public"."enum_products_status" AS ENUM('draft', 'published');
  CREATE TYPE "public"."enum__products_v_blocks_arabic_text_kind" AS ENUM('arabic', 'quran');
  CREATE TYPE "public"."enum__products_v_version_currency" AS ENUM('LKR');
  CREATE TYPE "public"."enum__products_v_version_stock_mode" AS ENUM('tracked', 'untracked');
  CREATE TYPE "public"."enum__products_v_version_status" AS ENUM('draft', 'published');
  CREATE TYPE "public"."enum_orders_status" AS ENUM('pending-payment', 'paid', 'processing', 'ready', 'fulfilled', 'cancelled', 'refunded', 'exception');
  CREATE TYPE "public"."enum_orders_fulfilment" AS ENUM('pickup', 'delivery');
  CREATE TYPE "public"."enum_orders_currency" AS ENUM('LKR');
  ALTER TYPE "public"."enum_roles_permissions" ADD VALUE 'shop.products.manage';
  ALTER TYPE "public"."enum_roles_permissions" ADD VALUE 'shop.orders.read';
  ALTER TYPE "public"."enum_roles_permissions" ADD VALUE 'shop.orders.manage';
  ALTER TYPE "public"."enum_roles_permissions" ADD VALUE 'shop.stock.manage';
  ALTER TYPE "public"."enum_workflows_transitions_permission" ADD VALUE 'shop.products.manage';
  ALTER TYPE "public"."enum_workflows_transitions_permission" ADD VALUE 'shop.orders.read';
  ALTER TYPE "public"."enum_workflows_transitions_permission" ADD VALUE 'shop.orders.manage';
  ALTER TYPE "public"."enum_workflows_transitions_permission" ADD VALUE 'shop.stock.manage';
  ALTER TYPE "public"."enum_config_changes_key" ADD VALUE 'shop.guest-checkout' BEFORE 'site.search.enabled';
  ALTER TYPE "public"."enum_config_changes_key" ADD VALUE 'shop.fulfilment-pickup' BEFORE 'site.search.enabled';
  ALTER TYPE "public"."enum_config_changes_key" ADD VALUE 'shop.fulfilment-delivery' BEFORE 'site.search.enabled';
  ALTER TYPE "public"."enum_config_changes_key" ADD VALUE 'shop.checkout-rate-limit-per-hour' BEFORE 'site.search.enabled';
  ALTER TYPE "public"."enum_config_changes_key" ADD VALUE 'shop.reservation-minutes' BEFORE 'site.search.enabled';
  ALTER TYPE "public"."enum_config_changes_key" ADD VALUE 'shop.refund-policy-version' BEFORE 'site.search.enabled';
  ALTER TYPE "public"."enum_config_values_key" ADD VALUE 'shop.guest-checkout' BEFORE 'site.search.enabled';
  ALTER TYPE "public"."enum_config_values_key" ADD VALUE 'shop.fulfilment-pickup' BEFORE 'site.search.enabled';
  ALTER TYPE "public"."enum_config_values_key" ADD VALUE 'shop.fulfilment-delivery' BEFORE 'site.search.enabled';
  ALTER TYPE "public"."enum_config_values_key" ADD VALUE 'shop.checkout-rate-limit-per-hour' BEFORE 'site.search.enabled';
  ALTER TYPE "public"."enum_config_values_key" ADD VALUE 'shop.reservation-minutes' BEFORE 'site.search.enabled';
  ALTER TYPE "public"."enum_config_values_key" ADD VALUE 'shop.refund-policy-version' BEFORE 'site.search.enabled';
  CREATE TABLE "product_categories" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"name" varchar NOT NULL,
  	"slug" varchar NOT NULL,
  	"site_id" integer NOT NULL,
  	"order" numeric,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "products_blocks_rich_text" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"content" jsonb,
  	"block_name" varchar
  );
  
  CREATE TABLE "products_blocks_image" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"image_id" integer,
  	"caption" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "products_blocks_gallery" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"heading" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "products_blocks_call_to_action" (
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
  
  CREATE TABLE "products_blocks_quote" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"quote" varchar,
  	"attribution" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "products_blocks_statistics_items" (
  	"_order" integer NOT NULL,
  	"_parent_id" varchar NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"value" varchar,
  	"label" varchar
  );
  
  CREATE TABLE "products_blocks_statistics" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"heading" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "products_blocks_arabic_text" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"text" varchar,
  	"kind" "enum_products_blocks_arabic_text_kind" DEFAULT 'arabic',
  	"translation" varchar,
  	"reference" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "products_variants" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"label" varchar,
  	"sku" varchar,
  	"price_minor" numeric
  );
  
  CREATE TABLE "products" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"title" varchar,
  	"slug" varchar,
  	"site_id" integer,
  	"entity_id" integer,
  	"workflow_state" varchar DEFAULT 'draft',
  	"sku" varchar,
  	"category_id" integer,
  	"summary" varchar,
  	"price_minor" numeric,
  	"currency" "enum_products_currency" DEFAULT 'LKR',
  	"stock_mode" "enum_products_stock_mode" DEFAULT 'tracked',
  	"available" boolean DEFAULT true,
  	"order" numeric,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"_status" "enum_products_status" DEFAULT 'draft'
  );
  
  CREATE TABLE "products_rels" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer,
  	"parent_id" integer NOT NULL,
  	"path" varchar NOT NULL,
  	"media_id" integer
  );
  
  CREATE TABLE "_products_v_blocks_rich_text" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"content" jsonb,
  	"_uuid" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "_products_v_blocks_image" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"image_id" integer,
  	"caption" varchar,
  	"_uuid" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "_products_v_blocks_gallery" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"heading" varchar,
  	"_uuid" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "_products_v_blocks_call_to_action" (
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
  
  CREATE TABLE "_products_v_blocks_quote" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"quote" varchar,
  	"attribution" varchar,
  	"_uuid" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "_products_v_blocks_statistics_items" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"value" varchar,
  	"label" varchar,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_products_v_blocks_statistics" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"heading" varchar,
  	"_uuid" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "_products_v_blocks_arabic_text" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"text" varchar,
  	"kind" "enum__products_v_blocks_arabic_text_kind" DEFAULT 'arabic',
  	"translation" varchar,
  	"reference" varchar,
  	"_uuid" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "_products_v_version_variants" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"label" varchar,
  	"sku" varchar,
  	"price_minor" numeric,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_products_v" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"parent_id" integer,
  	"version_title" varchar,
  	"version_slug" varchar,
  	"version_site_id" integer,
  	"version_entity_id" integer,
  	"version_workflow_state" varchar DEFAULT 'draft',
  	"version_sku" varchar,
  	"version_category_id" integer,
  	"version_summary" varchar,
  	"version_price_minor" numeric,
  	"version_currency" "enum__products_v_version_currency" DEFAULT 'LKR',
  	"version_stock_mode" "enum__products_v_version_stock_mode" DEFAULT 'tracked',
  	"version_available" boolean DEFAULT true,
  	"version_order" numeric,
  	"version_updated_at" timestamp(3) with time zone,
  	"version_created_at" timestamp(3) with time zone,
  	"version__status" "enum__products_v_version_status" DEFAULT 'draft',
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"latest" boolean
  );
  
  CREATE TABLE "_products_v_rels" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer,
  	"parent_id" integer NOT NULL,
  	"path" varchar NOT NULL,
  	"media_id" integer
  );
  
  CREATE TABLE "orders_lines" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"product_id" integer NOT NULL,
  	"title" varchar NOT NULL,
  	"sku" varchar NOT NULL,
  	"variant_label" varchar,
  	"quantity" numeric NOT NULL,
  	"unit_price_minor" numeric NOT NULL,
  	"line_total_minor" numeric NOT NULL
  );
  
  CREATE TABLE "orders" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"reference" varchar NOT NULL,
  	"site_id" integer NOT NULL,
  	"entity_id" integer NOT NULL,
  	"status" "enum_orders_status" NOT NULL,
  	"buyer_name" varchar NOT NULL,
  	"buyer_email" varchar NOT NULL,
  	"buyer_phone" varchar,
  	"fulfilment" "enum_orders_fulfilment" NOT NULL,
  	"delivery_address" varchar,
  	"total_minor" numeric NOT NULL,
  	"currency" "enum_orders_currency" NOT NULL,
  	"policy_version" numeric NOT NULL,
  	"reservation_expires_at" timestamp(3) with time zone,
  	"paid_at" timestamp(3) with time zone,
  	"refunded_minor" numeric DEFAULT 0,
  	"source_hash" varchar,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "order_events" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order_id" integer NOT NULL,
  	"site_id" integer NOT NULL,
  	"from" varchar,
  	"to" varchar NOT NULL,
  	"amount_minor" numeric,
  	"gateway_reference" varchar,
  	"note" varchar,
  	"actor_id" integer,
  	"occurred_at" timestamp(3) with time zone NOT NULL
  );
  
  CREATE TABLE "stock_adjustments" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"product_id" integer NOT NULL,
  	"site_id" integer NOT NULL,
  	"sku" varchar NOT NULL,
  	"change" numeric NOT NULL,
  	"reason" varchar NOT NULL,
  	"actor_id" integer NOT NULL,
  	"occurred_at" timestamp(3) with time zone NOT NULL
  );
  
  ALTER TABLE "payload_locked_documents_rels" ADD COLUMN "product_categories_id" integer;
  ALTER TABLE "payload_locked_documents_rels" ADD COLUMN "products_id" integer;
  ALTER TABLE "payload_locked_documents_rels" ADD COLUMN "orders_id" integer;
  ALTER TABLE "payload_locked_documents_rels" ADD COLUMN "order_events_id" integer;
  ALTER TABLE "payload_locked_documents_rels" ADD COLUMN "stock_adjustments_id" integer;
  ALTER TABLE "product_categories" ADD CONSTRAINT "product_categories_site_id_sites_id_fk" FOREIGN KEY ("site_id") REFERENCES "public"."sites"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "products_blocks_rich_text" ADD CONSTRAINT "products_blocks_rich_text_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."products"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "products_blocks_image" ADD CONSTRAINT "products_blocks_image_image_id_media_id_fk" FOREIGN KEY ("image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "products_blocks_image" ADD CONSTRAINT "products_blocks_image_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."products"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "products_blocks_gallery" ADD CONSTRAINT "products_blocks_gallery_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."products"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "products_blocks_call_to_action" ADD CONSTRAINT "products_blocks_call_to_action_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."products"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "products_blocks_quote" ADD CONSTRAINT "products_blocks_quote_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."products"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "products_blocks_statistics_items" ADD CONSTRAINT "products_blocks_statistics_items_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."products_blocks_statistics"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "products_blocks_statistics" ADD CONSTRAINT "products_blocks_statistics_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."products"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "products_blocks_arabic_text" ADD CONSTRAINT "products_blocks_arabic_text_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."products"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "products_variants" ADD CONSTRAINT "products_variants_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."products"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "products" ADD CONSTRAINT "products_site_id_sites_id_fk" FOREIGN KEY ("site_id") REFERENCES "public"."sites"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "products" ADD CONSTRAINT "products_entity_id_legal_entities_id_fk" FOREIGN KEY ("entity_id") REFERENCES "public"."legal_entities"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "products" ADD CONSTRAINT "products_category_id_product_categories_id_fk" FOREIGN KEY ("category_id") REFERENCES "public"."product_categories"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "products_rels" ADD CONSTRAINT "products_rels_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."products"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "products_rels" ADD CONSTRAINT "products_rels_media_fk" FOREIGN KEY ("media_id") REFERENCES "public"."media"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_products_v_blocks_rich_text" ADD CONSTRAINT "_products_v_blocks_rich_text_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_products_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_products_v_blocks_image" ADD CONSTRAINT "_products_v_blocks_image_image_id_media_id_fk" FOREIGN KEY ("image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_products_v_blocks_image" ADD CONSTRAINT "_products_v_blocks_image_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_products_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_products_v_blocks_gallery" ADD CONSTRAINT "_products_v_blocks_gallery_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_products_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_products_v_blocks_call_to_action" ADD CONSTRAINT "_products_v_blocks_call_to_action_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_products_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_products_v_blocks_quote" ADD CONSTRAINT "_products_v_blocks_quote_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_products_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_products_v_blocks_statistics_items" ADD CONSTRAINT "_products_v_blocks_statistics_items_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_products_v_blocks_statistics"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_products_v_blocks_statistics" ADD CONSTRAINT "_products_v_blocks_statistics_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_products_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_products_v_blocks_arabic_text" ADD CONSTRAINT "_products_v_blocks_arabic_text_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_products_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_products_v_version_variants" ADD CONSTRAINT "_products_v_version_variants_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_products_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_products_v" ADD CONSTRAINT "_products_v_parent_id_products_id_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."products"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_products_v" ADD CONSTRAINT "_products_v_version_site_id_sites_id_fk" FOREIGN KEY ("version_site_id") REFERENCES "public"."sites"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_products_v" ADD CONSTRAINT "_products_v_version_entity_id_legal_entities_id_fk" FOREIGN KEY ("version_entity_id") REFERENCES "public"."legal_entities"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_products_v" ADD CONSTRAINT "_products_v_version_category_id_product_categories_id_fk" FOREIGN KEY ("version_category_id") REFERENCES "public"."product_categories"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_products_v_rels" ADD CONSTRAINT "_products_v_rels_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."_products_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_products_v_rels" ADD CONSTRAINT "_products_v_rels_media_fk" FOREIGN KEY ("media_id") REFERENCES "public"."media"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "orders_lines" ADD CONSTRAINT "orders_lines_product_id_products_id_fk" FOREIGN KEY ("product_id") REFERENCES "public"."products"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "orders_lines" ADD CONSTRAINT "orders_lines_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."orders"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "orders" ADD CONSTRAINT "orders_site_id_sites_id_fk" FOREIGN KEY ("site_id") REFERENCES "public"."sites"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "orders" ADD CONSTRAINT "orders_entity_id_legal_entities_id_fk" FOREIGN KEY ("entity_id") REFERENCES "public"."legal_entities"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "order_events" ADD CONSTRAINT "order_events_order_id_orders_id_fk" FOREIGN KEY ("order_id") REFERENCES "public"."orders"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "order_events" ADD CONSTRAINT "order_events_site_id_sites_id_fk" FOREIGN KEY ("site_id") REFERENCES "public"."sites"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "order_events" ADD CONSTRAINT "order_events_actor_id_users_id_fk" FOREIGN KEY ("actor_id") REFERENCES "public"."users"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "stock_adjustments" ADD CONSTRAINT "stock_adjustments_product_id_products_id_fk" FOREIGN KEY ("product_id") REFERENCES "public"."products"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "stock_adjustments" ADD CONSTRAINT "stock_adjustments_site_id_sites_id_fk" FOREIGN KEY ("site_id") REFERENCES "public"."sites"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "stock_adjustments" ADD CONSTRAINT "stock_adjustments_actor_id_users_id_fk" FOREIGN KEY ("actor_id") REFERENCES "public"."users"("id") ON DELETE set null ON UPDATE no action;
  CREATE INDEX "product_categories_site_idx" ON "product_categories" USING btree ("site_id");
  CREATE INDEX "product_categories_updated_at_idx" ON "product_categories" USING btree ("updated_at");
  CREATE INDEX "product_categories_created_at_idx" ON "product_categories" USING btree ("created_at");
  CREATE UNIQUE INDEX "site_slug_10_idx" ON "product_categories" USING btree ("site_id","slug");
  CREATE INDEX "products_blocks_rich_text_order_idx" ON "products_blocks_rich_text" USING btree ("_order");
  CREATE INDEX "products_blocks_rich_text_parent_id_idx" ON "products_blocks_rich_text" USING btree ("_parent_id");
  CREATE INDEX "products_blocks_rich_text_path_idx" ON "products_blocks_rich_text" USING btree ("_path");
  CREATE INDEX "products_blocks_image_order_idx" ON "products_blocks_image" USING btree ("_order");
  CREATE INDEX "products_blocks_image_parent_id_idx" ON "products_blocks_image" USING btree ("_parent_id");
  CREATE INDEX "products_blocks_image_path_idx" ON "products_blocks_image" USING btree ("_path");
  CREATE INDEX "products_blocks_image_image_idx" ON "products_blocks_image" USING btree ("image_id");
  CREATE INDEX "products_blocks_gallery_order_idx" ON "products_blocks_gallery" USING btree ("_order");
  CREATE INDEX "products_blocks_gallery_parent_id_idx" ON "products_blocks_gallery" USING btree ("_parent_id");
  CREATE INDEX "products_blocks_gallery_path_idx" ON "products_blocks_gallery" USING btree ("_path");
  CREATE INDEX "products_blocks_call_to_action_order_idx" ON "products_blocks_call_to_action" USING btree ("_order");
  CREATE INDEX "products_blocks_call_to_action_parent_id_idx" ON "products_blocks_call_to_action" USING btree ("_parent_id");
  CREATE INDEX "products_blocks_call_to_action_path_idx" ON "products_blocks_call_to_action" USING btree ("_path");
  CREATE INDEX "products_blocks_quote_order_idx" ON "products_blocks_quote" USING btree ("_order");
  CREATE INDEX "products_blocks_quote_parent_id_idx" ON "products_blocks_quote" USING btree ("_parent_id");
  CREATE INDEX "products_blocks_quote_path_idx" ON "products_blocks_quote" USING btree ("_path");
  CREATE INDEX "products_blocks_statistics_items_order_idx" ON "products_blocks_statistics_items" USING btree ("_order");
  CREATE INDEX "products_blocks_statistics_items_parent_id_idx" ON "products_blocks_statistics_items" USING btree ("_parent_id");
  CREATE INDEX "products_blocks_statistics_order_idx" ON "products_blocks_statistics" USING btree ("_order");
  CREATE INDEX "products_blocks_statistics_parent_id_idx" ON "products_blocks_statistics" USING btree ("_parent_id");
  CREATE INDEX "products_blocks_statistics_path_idx" ON "products_blocks_statistics" USING btree ("_path");
  CREATE INDEX "products_blocks_arabic_text_order_idx" ON "products_blocks_arabic_text" USING btree ("_order");
  CREATE INDEX "products_blocks_arabic_text_parent_id_idx" ON "products_blocks_arabic_text" USING btree ("_parent_id");
  CREATE INDEX "products_blocks_arabic_text_path_idx" ON "products_blocks_arabic_text" USING btree ("_path");
  CREATE INDEX "products_variants_order_idx" ON "products_variants" USING btree ("_order");
  CREATE INDEX "products_variants_parent_id_idx" ON "products_variants" USING btree ("_parent_id");
  CREATE INDEX "products_slug_idx" ON "products" USING btree ("slug");
  CREATE INDEX "products_site_idx" ON "products" USING btree ("site_id");
  CREATE INDEX "products_entity_idx" ON "products" USING btree ("entity_id");
  CREATE INDEX "products_workflow_state_idx" ON "products" USING btree ("workflow_state");
  CREATE INDEX "products_category_idx" ON "products" USING btree ("category_id");
  CREATE INDEX "products_updated_at_idx" ON "products" USING btree ("updated_at");
  CREATE INDEX "products_created_at_idx" ON "products" USING btree ("created_at");
  CREATE INDEX "products__status_idx" ON "products" USING btree ("_status");
  CREATE UNIQUE INDEX "site_slug_11_idx" ON "products" USING btree ("site_id","slug");
  CREATE INDEX "products_rels_order_idx" ON "products_rels" USING btree ("order");
  CREATE INDEX "products_rels_parent_idx" ON "products_rels" USING btree ("parent_id");
  CREATE INDEX "products_rels_path_idx" ON "products_rels" USING btree ("path");
  CREATE INDEX "products_rels_media_id_idx" ON "products_rels" USING btree ("media_id");
  CREATE INDEX "_products_v_blocks_rich_text_order_idx" ON "_products_v_blocks_rich_text" USING btree ("_order");
  CREATE INDEX "_products_v_blocks_rich_text_parent_id_idx" ON "_products_v_blocks_rich_text" USING btree ("_parent_id");
  CREATE INDEX "_products_v_blocks_rich_text_path_idx" ON "_products_v_blocks_rich_text" USING btree ("_path");
  CREATE INDEX "_products_v_blocks_image_order_idx" ON "_products_v_blocks_image" USING btree ("_order");
  CREATE INDEX "_products_v_blocks_image_parent_id_idx" ON "_products_v_blocks_image" USING btree ("_parent_id");
  CREATE INDEX "_products_v_blocks_image_path_idx" ON "_products_v_blocks_image" USING btree ("_path");
  CREATE INDEX "_products_v_blocks_image_image_idx" ON "_products_v_blocks_image" USING btree ("image_id");
  CREATE INDEX "_products_v_blocks_gallery_order_idx" ON "_products_v_blocks_gallery" USING btree ("_order");
  CREATE INDEX "_products_v_blocks_gallery_parent_id_idx" ON "_products_v_blocks_gallery" USING btree ("_parent_id");
  CREATE INDEX "_products_v_blocks_gallery_path_idx" ON "_products_v_blocks_gallery" USING btree ("_path");
  CREATE INDEX "_products_v_blocks_call_to_action_order_idx" ON "_products_v_blocks_call_to_action" USING btree ("_order");
  CREATE INDEX "_products_v_blocks_call_to_action_parent_id_idx" ON "_products_v_blocks_call_to_action" USING btree ("_parent_id");
  CREATE INDEX "_products_v_blocks_call_to_action_path_idx" ON "_products_v_blocks_call_to_action" USING btree ("_path");
  CREATE INDEX "_products_v_blocks_quote_order_idx" ON "_products_v_blocks_quote" USING btree ("_order");
  CREATE INDEX "_products_v_blocks_quote_parent_id_idx" ON "_products_v_blocks_quote" USING btree ("_parent_id");
  CREATE INDEX "_products_v_blocks_quote_path_idx" ON "_products_v_blocks_quote" USING btree ("_path");
  CREATE INDEX "_products_v_blocks_statistics_items_order_idx" ON "_products_v_blocks_statistics_items" USING btree ("_order");
  CREATE INDEX "_products_v_blocks_statistics_items_parent_id_idx" ON "_products_v_blocks_statistics_items" USING btree ("_parent_id");
  CREATE INDEX "_products_v_blocks_statistics_order_idx" ON "_products_v_blocks_statistics" USING btree ("_order");
  CREATE INDEX "_products_v_blocks_statistics_parent_id_idx" ON "_products_v_blocks_statistics" USING btree ("_parent_id");
  CREATE INDEX "_products_v_blocks_statistics_path_idx" ON "_products_v_blocks_statistics" USING btree ("_path");
  CREATE INDEX "_products_v_blocks_arabic_text_order_idx" ON "_products_v_blocks_arabic_text" USING btree ("_order");
  CREATE INDEX "_products_v_blocks_arabic_text_parent_id_idx" ON "_products_v_blocks_arabic_text" USING btree ("_parent_id");
  CREATE INDEX "_products_v_blocks_arabic_text_path_idx" ON "_products_v_blocks_arabic_text" USING btree ("_path");
  CREATE INDEX "_products_v_version_variants_order_idx" ON "_products_v_version_variants" USING btree ("_order");
  CREATE INDEX "_products_v_version_variants_parent_id_idx" ON "_products_v_version_variants" USING btree ("_parent_id");
  CREATE INDEX "_products_v_parent_idx" ON "_products_v" USING btree ("parent_id");
  CREATE INDEX "_products_v_version_version_slug_idx" ON "_products_v" USING btree ("version_slug");
  CREATE INDEX "_products_v_version_version_site_idx" ON "_products_v" USING btree ("version_site_id");
  CREATE INDEX "_products_v_version_version_entity_idx" ON "_products_v" USING btree ("version_entity_id");
  CREATE INDEX "_products_v_version_version_workflow_state_idx" ON "_products_v" USING btree ("version_workflow_state");
  CREATE INDEX "_products_v_version_version_category_idx" ON "_products_v" USING btree ("version_category_id");
  CREATE INDEX "_products_v_version_version_updated_at_idx" ON "_products_v" USING btree ("version_updated_at");
  CREATE INDEX "_products_v_version_version_created_at_idx" ON "_products_v" USING btree ("version_created_at");
  CREATE INDEX "_products_v_version_version__status_idx" ON "_products_v" USING btree ("version__status");
  CREATE INDEX "_products_v_created_at_idx" ON "_products_v" USING btree ("created_at");
  CREATE INDEX "_products_v_updated_at_idx" ON "_products_v" USING btree ("updated_at");
  CREATE INDEX "_products_v_latest_idx" ON "_products_v" USING btree ("latest");
  CREATE INDEX "version_site_version_slug_8_idx" ON "_products_v" USING btree ("version_site_id","version_slug");
  CREATE INDEX "_products_v_rels_order_idx" ON "_products_v_rels" USING btree ("order");
  CREATE INDEX "_products_v_rels_parent_idx" ON "_products_v_rels" USING btree ("parent_id");
  CREATE INDEX "_products_v_rels_path_idx" ON "_products_v_rels" USING btree ("path");
  CREATE INDEX "_products_v_rels_media_id_idx" ON "_products_v_rels" USING btree ("media_id");
  CREATE INDEX "orders_lines_order_idx" ON "orders_lines" USING btree ("_order");
  CREATE INDEX "orders_lines_parent_id_idx" ON "orders_lines" USING btree ("_parent_id");
  CREATE INDEX "orders_lines_product_idx" ON "orders_lines" USING btree ("product_id");
  CREATE INDEX "orders_lines_sku_idx" ON "orders_lines" USING btree ("sku");
  CREATE UNIQUE INDEX "orders_reference_idx" ON "orders" USING btree ("reference");
  CREATE INDEX "orders_site_idx" ON "orders" USING btree ("site_id");
  CREATE INDEX "orders_entity_idx" ON "orders" USING btree ("entity_id");
  CREATE INDEX "orders_status_idx" ON "orders" USING btree ("status");
  CREATE INDEX "orders_source_hash_idx" ON "orders" USING btree ("source_hash");
  CREATE INDEX "orders_updated_at_idx" ON "orders" USING btree ("updated_at");
  CREATE INDEX "orders_created_at_idx" ON "orders" USING btree ("created_at");
  CREATE INDEX "order_events_order_idx" ON "order_events" USING btree ("order_id");
  CREATE INDEX "order_events_site_idx" ON "order_events" USING btree ("site_id");
  CREATE INDEX "order_events_actor_idx" ON "order_events" USING btree ("actor_id");
  CREATE INDEX "stock_adjustments_product_idx" ON "stock_adjustments" USING btree ("product_id");
  CREATE INDEX "stock_adjustments_site_idx" ON "stock_adjustments" USING btree ("site_id");
  CREATE INDEX "stock_adjustments_sku_idx" ON "stock_adjustments" USING btree ("sku");
  CREATE INDEX "stock_adjustments_actor_idx" ON "stock_adjustments" USING btree ("actor_id");
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_product_categories_fk" FOREIGN KEY ("product_categories_id") REFERENCES "public"."product_categories"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_products_fk" FOREIGN KEY ("products_id") REFERENCES "public"."products"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_orders_fk" FOREIGN KEY ("orders_id") REFERENCES "public"."orders"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_order_events_fk" FOREIGN KEY ("order_events_id") REFERENCES "public"."order_events"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_stock_adjustments_fk" FOREIGN KEY ("stock_adjustments_id") REFERENCES "public"."stock_adjustments"("id") ON DELETE cascade ON UPDATE no action;
  CREATE INDEX "payload_locked_documents_rels_product_categories_id_idx" ON "payload_locked_documents_rels" USING btree ("product_categories_id");
  CREATE INDEX "payload_locked_documents_rels_products_id_idx" ON "payload_locked_documents_rels" USING btree ("products_id");
  CREATE INDEX "payload_locked_documents_rels_orders_id_idx" ON "payload_locked_documents_rels" USING btree ("orders_id");
  CREATE INDEX "payload_locked_documents_rels_order_events_id_idx" ON "payload_locked_documents_rels" USING btree ("order_events_id");
  CREATE INDEX "payload_locked_documents_rels_stock_adjustments_id_idx" ON "payload_locked_documents_rels" USING btree ("stock_adjustments_id");`)
  // Added by hand (D-098, R-107): amounts and prices are positive whole minor units, quantities
  // whole units, in the database too. Payload's schema snapshot does not know CHECK constraints.
  await db.execute(sql`
  ALTER TABLE "products" ADD CONSTRAINT "products_price_minor_whole" CHECK ("price_minor" > 0 AND "price_minor" = trunc("price_minor"));
  ALTER TABLE "orders" ADD CONSTRAINT "orders_total_minor_whole" CHECK ("total_minor" > 0 AND "total_minor" = trunc("total_minor"));
  ALTER TABLE "orders" ADD CONSTRAINT "orders_refunded_within_total" CHECK ("refunded_minor" IS NULL OR ("refunded_minor" >= 0 AND "refunded_minor" <= "total_minor" AND "refunded_minor" = trunc("refunded_minor")));
  ALTER TABLE "orders_lines" ADD CONSTRAINT "orders_lines_whole" CHECK ("quantity" > 0 AND "quantity" = trunc("quantity") AND "unit_price_minor" > 0 AND "line_total_minor" = "unit_price_minor" * "quantity");
  ALTER TABLE "stock_adjustments" ADD CONSTRAINT "stock_adjustments_change_whole" CHECK ("change" <> 0 AND "change" = trunc("change"));`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "product_categories" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "products_blocks_rich_text" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "products_blocks_image" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "products_blocks_gallery" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "products_blocks_call_to_action" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "products_blocks_quote" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "products_blocks_statistics_items" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "products_blocks_statistics" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "products_blocks_arabic_text" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "products_variants" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "products" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "products_rels" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_products_v_blocks_rich_text" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_products_v_blocks_image" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_products_v_blocks_gallery" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_products_v_blocks_call_to_action" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_products_v_blocks_quote" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_products_v_blocks_statistics_items" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_products_v_blocks_statistics" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_products_v_blocks_arabic_text" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_products_v_version_variants" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_products_v" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_products_v_rels" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "orders_lines" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "orders" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "order_events" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "stock_adjustments" DISABLE ROW LEVEL SECURITY;
  DROP TABLE "product_categories" CASCADE;
  DROP TABLE "products_blocks_rich_text" CASCADE;
  DROP TABLE "products_blocks_image" CASCADE;
  DROP TABLE "products_blocks_gallery" CASCADE;
  DROP TABLE "products_blocks_call_to_action" CASCADE;
  DROP TABLE "products_blocks_quote" CASCADE;
  DROP TABLE "products_blocks_statistics_items" CASCADE;
  DROP TABLE "products_blocks_statistics" CASCADE;
  DROP TABLE "products_blocks_arabic_text" CASCADE;
  DROP TABLE "products_variants" CASCADE;
  DROP TABLE "products" CASCADE;
  DROP TABLE "products_rels" CASCADE;
  DROP TABLE "_products_v_blocks_rich_text" CASCADE;
  DROP TABLE "_products_v_blocks_image" CASCADE;
  DROP TABLE "_products_v_blocks_gallery" CASCADE;
  DROP TABLE "_products_v_blocks_call_to_action" CASCADE;
  DROP TABLE "_products_v_blocks_quote" CASCADE;
  DROP TABLE "_products_v_blocks_statistics_items" CASCADE;
  DROP TABLE "_products_v_blocks_statistics" CASCADE;
  DROP TABLE "_products_v_blocks_arabic_text" CASCADE;
  DROP TABLE "_products_v_version_variants" CASCADE;
  DROP TABLE "_products_v" CASCADE;
  DROP TABLE "_products_v_rels" CASCADE;
  DROP TABLE "orders_lines" CASCADE;
  DROP TABLE "orders" CASCADE;
  DROP TABLE "order_events" CASCADE;
  DROP TABLE "stock_adjustments" CASCADE;
  ALTER TABLE "payload_locked_documents_rels" DROP CONSTRAINT "payload_locked_documents_rels_product_categories_fk";
  
  ALTER TABLE "payload_locked_documents_rels" DROP CONSTRAINT "payload_locked_documents_rels_products_fk";
  
  ALTER TABLE "payload_locked_documents_rels" DROP CONSTRAINT "payload_locked_documents_rels_orders_fk";
  
  ALTER TABLE "payload_locked_documents_rels" DROP CONSTRAINT "payload_locked_documents_rels_order_events_fk";
  
  ALTER TABLE "payload_locked_documents_rels" DROP CONSTRAINT "payload_locked_documents_rels_stock_adjustments_fk";
  
  ALTER TABLE "roles_permissions" ALTER COLUMN "value" SET DATA TYPE text;
  DROP TYPE "public"."enum_roles_permissions";
  CREATE TYPE "public"."enum_roles_permissions" AS ENUM('identity.users.manage', 'identity.second-factor.reset', 'access.roles.manage', 'access.sites.manage', 'audit.read', 'config.manage', 'cms.content.create', 'cms.content.edit', 'cms.content.review', 'cms.content.publish', 'cms.navigation.manage', 'cms.media.manage', 'cms.forms.manage', 'enquiries.handle', 'payments.read', 'payments.manage', 'fundraising.funds.manage', 'fundraising.donations.read');
  ALTER TABLE "roles_permissions" ALTER COLUMN "value" SET DATA TYPE "public"."enum_roles_permissions" USING "value"::"public"."enum_roles_permissions";
  ALTER TABLE "workflows_transitions" ALTER COLUMN "permission" SET DATA TYPE text;
  DROP TYPE "public"."enum_workflows_transitions_permission";
  CREATE TYPE "public"."enum_workflows_transitions_permission" AS ENUM('identity.users.manage', 'identity.second-factor.reset', 'access.roles.manage', 'access.sites.manage', 'audit.read', 'config.manage', 'cms.content.create', 'cms.content.edit', 'cms.content.review', 'cms.content.publish', 'cms.navigation.manage', 'cms.media.manage', 'cms.forms.manage', 'enquiries.handle', 'payments.read', 'payments.manage', 'fundraising.funds.manage', 'fundraising.donations.read');
  ALTER TABLE "workflows_transitions" ALTER COLUMN "permission" SET DATA TYPE "public"."enum_workflows_transitions_permission" USING "permission"::"public"."enum_workflows_transitions_permission";
  ALTER TABLE "config_changes" ALTER COLUMN "key" SET DATA TYPE text;
  DROP TYPE "public"."enum_config_changes_key";
  CREATE TYPE "public"."enum_config_changes_key" AS ENUM('site.operations-link.url', 'site.operations-link.label', 'notifications.review-reminder-hours', 'redirects.allowed-hosts', 'forms.rate-limit-per-hour', 'fundraising.max-donation-minor', 'payments.pending-alert-hours', 'site.search.enabled');
  ALTER TABLE "config_changes" ALTER COLUMN "key" SET DATA TYPE "public"."enum_config_changes_key" USING "key"::"public"."enum_config_changes_key";
  ALTER TABLE "config_values" ALTER COLUMN "key" SET DATA TYPE text;
  DROP TYPE "public"."enum_config_values_key";
  CREATE TYPE "public"."enum_config_values_key" AS ENUM('site.operations-link.url', 'site.operations-link.label', 'notifications.review-reminder-hours', 'redirects.allowed-hosts', 'forms.rate-limit-per-hour', 'fundraising.max-donation-minor', 'payments.pending-alert-hours', 'site.search.enabled');
  ALTER TABLE "config_values" ALTER COLUMN "key" SET DATA TYPE "public"."enum_config_values_key" USING "key"::"public"."enum_config_values_key";
  DROP INDEX "payload_locked_documents_rels_product_categories_id_idx";
  DROP INDEX "payload_locked_documents_rels_products_id_idx";
  DROP INDEX "payload_locked_documents_rels_orders_id_idx";
  DROP INDEX "payload_locked_documents_rels_order_events_id_idx";
  DROP INDEX "payload_locked_documents_rels_stock_adjustments_id_idx";
  ALTER TABLE "payload_locked_documents_rels" DROP COLUMN "product_categories_id";
  ALTER TABLE "payload_locked_documents_rels" DROP COLUMN "products_id";
  ALTER TABLE "payload_locked_documents_rels" DROP COLUMN "orders_id";
  ALTER TABLE "payload_locked_documents_rels" DROP COLUMN "order_events_id";
  ALTER TABLE "payload_locked_documents_rels" DROP COLUMN "stock_adjustments_id";
  DROP TYPE "public"."enum_products_blocks_arabic_text_kind";
  DROP TYPE "public"."enum_products_currency";
  DROP TYPE "public"."enum_products_stock_mode";
  DROP TYPE "public"."enum_products_status";
  DROP TYPE "public"."enum__products_v_blocks_arabic_text_kind";
  DROP TYPE "public"."enum__products_v_version_currency";
  DROP TYPE "public"."enum__products_v_version_stock_mode";
  DROP TYPE "public"."enum__products_v_version_status";
  DROP TYPE "public"."enum_orders_status";
  DROP TYPE "public"."enum_orders_fulfilment";
  DROP TYPE "public"."enum_orders_currency";`)
}
