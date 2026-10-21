import * as migration_20260924_063629_initial from './20260924_063629_initial';
import * as migration_20260924_070555_staff_sign_in from './20260924_070555_staff_sign_in';
import * as migration_20260924_072200_system_administrator_flag from './20260924_072200_system_administrator_flag';
import * as migration_20260924_082217_roles_sites_audit from './20260924_082217_roles_sites_audit';
import * as migration_20260924_104605_pages_workflows from './20260924_104605_pages_workflows';
import * as migration_20260924_111533_page_address_unique from './20260924_111533_page_address_unique';
import * as migration_20260926_171434_config_service from './20260926_171434_config_service';
import * as migration_20260926_174752_outbox from './20260926_174752_outbox';
import * as migration_20260927_033247_publish_schedules from './20260927_033247_publish_schedules';
import * as migration_20260927_073722_site_settings from './20260927_073722_site_settings';
import * as migration_20260928_071551_stories from './20260928_071551_stories';
import * as migration_20260930_065303_redirects from './20260930_065303_redirects';
import * as migration_20260930_082815_import_legacy_source from './20260930_082815_import_legacy_source';
import * as migration_20260930_084102_import_fingerprint from './20260930_084102_import_fingerprint';
import * as migration_20261001_052734_media_library from './20261001_052734_media_library';
import * as migration_20261001_061312_media_sizes from './20261001_061312_media_sizes';
import * as migration_20261005_125735_forms from './20261005_125735_forms';
import * as migration_20261006_092209_programmes from './20261006_092209_programmes';
import * as migration_20261006_123915_people from './20261006_123915_people';
import * as migration_20261006_132249_documents from './20261006_132249_documents';
import * as migration_20261006_162810_events from './20261006_162810_events';
import * as migration_20261006_165857_publications from './20261006_165857_publications';
import * as migration_20261006_172213_arabic_text from './20261006_172213_arabic_text';
import * as migration_20261014_132451_migration_inventory from './20261014_132451_migration_inventory';
import * as migration_20261015_055750_testimonials from './20261015_055750_testimonials';
import * as migration_20261020_061233_search_config from './20261020_061233_search_config';
import * as migration_20261020_085651_payments_and_fundraising from './20261020_085651_payments_and_fundraising';
import * as migration_20261020_100644_payment_exceptions from './20261020_100644_payment_exceptions';
import * as migration_20261020_113228_shop from './20261020_113228_shop';

export const migrations = [
  {
    up: migration_20260924_063629_initial.up,
    down: migration_20260924_063629_initial.down,
    name: '20260924_063629_initial',
  },
  {
    up: migration_20260924_070555_staff_sign_in.up,
    down: migration_20260924_070555_staff_sign_in.down,
    name: '20260924_070555_staff_sign_in',
  },
  {
    up: migration_20260924_072200_system_administrator_flag.up,
    down: migration_20260924_072200_system_administrator_flag.down,
    name: '20260924_072200_system_administrator_flag',
  },
  {
    up: migration_20260924_082217_roles_sites_audit.up,
    down: migration_20260924_082217_roles_sites_audit.down,
    name: '20260924_082217_roles_sites_audit',
  },
  {
    up: migration_20260924_104605_pages_workflows.up,
    down: migration_20260924_104605_pages_workflows.down,
    name: '20260924_104605_pages_workflows',
  },
  {
    up: migration_20260924_111533_page_address_unique.up,
    down: migration_20260924_111533_page_address_unique.down,
    name: '20260924_111533_page_address_unique',
  },
  {
    up: migration_20260926_171434_config_service.up,
    down: migration_20260926_171434_config_service.down,
    name: '20260926_171434_config_service',
  },
  {
    up: migration_20260926_174752_outbox.up,
    down: migration_20260926_174752_outbox.down,
    name: '20260926_174752_outbox',
  },
  {
    up: migration_20260927_033247_publish_schedules.up,
    down: migration_20260927_033247_publish_schedules.down,
    name: '20260927_033247_publish_schedules',
  },
  {
    up: migration_20260927_073722_site_settings.up,
    down: migration_20260927_073722_site_settings.down,
    name: '20260927_073722_site_settings',
  },
  {
    up: migration_20260928_071551_stories.up,
    down: migration_20260928_071551_stories.down,
    name: '20260928_071551_stories',
  },
  {
    up: migration_20260930_065303_redirects.up,
    down: migration_20260930_065303_redirects.down,
    name: '20260930_065303_redirects',
  },
  {
    up: migration_20260930_082815_import_legacy_source.up,
    down: migration_20260930_082815_import_legacy_source.down,
    name: '20260930_082815_import_legacy_source',
  },
  {
    up: migration_20260930_084102_import_fingerprint.up,
    down: migration_20260930_084102_import_fingerprint.down,
    name: '20260930_084102_import_fingerprint',
  },
  {
    up: migration_20261001_052734_media_library.up,
    down: migration_20261001_052734_media_library.down,
    name: '20261001_052734_media_library',
  },
  {
    up: migration_20261001_061312_media_sizes.up,
    down: migration_20261001_061312_media_sizes.down,
    name: '20261001_061312_media_sizes',
  },
  {
    up: migration_20261005_125735_forms.up,
    down: migration_20261005_125735_forms.down,
    name: '20261005_125735_forms',
  },
  {
    up: migration_20261006_092209_programmes.up,
    down: migration_20261006_092209_programmes.down,
    name: '20261006_092209_programmes',
  },
  {
    up: migration_20261006_123915_people.up,
    down: migration_20261006_123915_people.down,
    name: '20261006_123915_people',
  },
  {
    up: migration_20261006_132249_documents.up,
    down: migration_20261006_132249_documents.down,
    name: '20261006_132249_documents',
  },
  {
    up: migration_20261006_162810_events.up,
    down: migration_20261006_162810_events.down,
    name: '20261006_162810_events',
  },
  {
    up: migration_20261006_165857_publications.up,
    down: migration_20261006_165857_publications.down,
    name: '20261006_165857_publications',
  },
  {
    up: migration_20261006_172213_arabic_text.up,
    down: migration_20261006_172213_arabic_text.down,
    name: '20261006_172213_arabic_text',
  },
  {
    up: migration_20261014_132451_migration_inventory.up,
    down: migration_20261014_132451_migration_inventory.down,
    name: '20261014_132451_migration_inventory',
  },
  {
    up: migration_20261015_055750_testimonials.up,
    down: migration_20261015_055750_testimonials.down,
    name: '20261015_055750_testimonials',
  },
  {
    up: migration_20261020_061233_search_config.up,
    down: migration_20261020_061233_search_config.down,
    name: '20261020_061233_search_config',
  },
  {
    up: migration_20261020_085651_payments_and_fundraising.up,
    down: migration_20261020_085651_payments_and_fundraising.down,
    name: '20261020_085651_payments_and_fundraising',
  },
  {
    up: migration_20261020_100644_payment_exceptions.up,
    down: migration_20261020_100644_payment_exceptions.down,
    name: '20261020_100644_payment_exceptions',
  },
  {
    up: migration_20261020_113228_shop.up,
    down: migration_20261020_113228_shop.down,
    name: '20261020_113228_shop'
  },
];
