// Author: M Azim Abdul Majeed | Assisted-by: Claude Code | Created: 2026-09-24T06:50Z | Version: 12 (2026-10-20: the payment module, F-038, D-098)
// Payload CMS configuration (D-002, D-016). The database is PostgreSQL (D-003, D-055). GraphQL is
// turned off (architecture section 6). Collections arrive with their features from slice S1 onwards.
import { postgresAdapter } from '@payloadcms/db-postgres'
import { nodemailerAdapter } from '@payloadcms/email-nodemailer'
import { lexicalEditor } from '@payloadcms/richtext-lexical'
import path from 'path'
import { buildConfig, createLocalReq } from 'payload'
import sharp from 'sharp'
import { fileURLToPath } from 'url'

import { AuditEvents } from './collections/AuditEvents'
import { ConfigChanges } from './collections/ConfigChanges'
import { ConfigValues } from './collections/ConfigValues'
import { FormSubmissions } from './collections/FormSubmissions'
import { Forms } from './collections/Forms'
import { Media } from './collections/Media'
import { OutboxAttempts } from './collections/OutboxAttempts'
import { OutboxMessages } from './collections/OutboxMessages'
import { Pages } from './collections/Pages'
import { PublishSchedules } from './collections/PublishSchedules'
import { Redirects } from './collections/Redirects'
import { Roles } from './collections/Roles'
import { SiteSettings } from './collections/SiteSettings'
import { DocumentFiles } from './collections/DocumentFiles'
import { Events } from './collections/Events'
import { Publications } from './collections/Publications'
import { MigrationInventory } from './collections/MigrationInventory'
import { Documents } from './collections/Documents'
import { People } from './collections/People'
import { Testimonials } from './collections/Testimonials'
import { DevGatewayCharges } from './collections/DevGatewayCharges'
import { LegalEntities } from './collections/LegalEntities'
import { PaymentEvents, Payments } from './collections/Payments'
import { Donations } from './collections/Donations'
import { Funds } from './collections/Funds'
import { Receipts } from './collections/Receipts'
import { OrderEvents, Orders, StockAdjustments } from './collections/Orders'
import { ProductCategories, Products } from './collections/Products'
import { Stories } from './collections/Stories'
import { StoryCategories, StoryTags } from './collections/StoryTaxonomies'
import { Sites } from './collections/Sites'
import { Users } from './collections/Users'
import { WorkflowEvents } from './collections/WorkflowEvents'
import { Workflows } from './collections/Workflows'
import { ensureAccessDefaults } from './modules/access/defaults'
import { installAdministrationGuard } from './modules/access/protection'
import { installAuditProtection, registerAuditWriter } from './modules/audit/audit'
import { newEnquiriesFor } from './modules/cms/enquiries'
import { mayCheckImages, mediaWorklistFor } from './modules/cms/media-worklist-staff'
import { ensureSiteSettingsDefaults } from './modules/cms/site-settings'
import { ensureLegalEntities } from './modules/payments/entities'
import { resolveException } from './modules/payments/service'
import { shopEndpoints } from './modules/commerce/endpoints'
import { can } from './modules/access/policy'
import { deliveryMode, registerMailer } from './modules/notify/mailer'
import { workQueue } from './modules/workflow/notifications'
import { failedSchedulesFor } from './modules/workflow/schedule'
import { ensureWorkflowDefaults } from './modules/workflow/service'
import { databaseConnectionString, getEnv } from './modules/system/env'

const dirname = path.dirname(fileURLToPath(import.meta.url))
const env = getEnv()

export default buildConfig({
  admin: {
    user: Users.slug,
    importMap: {
      baseDir: path.resolve(dirname),
    },
    components: {
      // The work queue of the signed-in person (F-026, AC-036, AC-033).
      afterDashboard: ['/modules/workflow/admin/WorkQueue#WorkQueue'],
      // The image-check worklist (F-020, SCR-108, A-061): a link in the menu, and its screen.
      afterNavLinks: [
        '/modules/cms/admin/MediaWorklistLink#MediaWorklistLink',
        // The payment exceptions screen (F-086, R-304).
        '/modules/payments/admin/PaymentExceptionsLink#PaymentExceptionsLink',
        // The shop orders screen (F-047 to F-049).
        '/modules/commerce/admin/ShopOrdersLink#ShopOrdersLink',
      ],
      views: {
        mediaWorklist: {
          Component: '/modules/cms/admin/MediaWorklistView#MediaWorklistView',
          path: '/media-worklist',
          exact: true,
          meta: { title: 'Image checks' },
        },
        paymentExceptions: {
          Component: '/modules/payments/admin/PaymentExceptionsView#PaymentExceptionsView',
          path: '/payment-exceptions',
          exact: true,
          meta: { title: 'Payment exceptions' },
        },
        shopOrders: {
          Component: '/modules/commerce/admin/ShopOrdersView#ShopOrdersView',
          path: '/shop-orders',
          exact: true,
          meta: { title: 'Shop orders' },
        },
      },
    },
  },
  endpoints: [
    // The shop manager's actions (F-047 to F-049).
    ...shopEndpoints,
    {
      // Records what was done about a payment on the exceptions view (F-086, R-304). JSON only.
      path: '/payment-exceptions/:id/resolve',
      method: 'post',
      handler: async (req) => {
        if (!req.user) return Response.json({ error: 'Sign in first.' }, { status: 401 })
        const user = await req.payload.findByID({
          collection: 'users',
          id: req.user.id,
          depth: 1,
          overrideAccess: true,
        })
        if (!can(user as never, 'payments.manage'))
          return Response.json(
            { error: 'Your roles do not let you manage payments.' },
            { status: 403 },
          )
        if (!req.headers.get('content-type')?.includes('application/json'))
          return Response.json({ error: 'Send JSON.' }, { status: 415 })
        const body = (await req.json?.().catch(() => null)) as { note?: unknown } | null
        try {
          await resolveException(
            req.payload,
            req.routeParams?.id as string,
            user.id,
            typeof body?.note === 'string' ? body.note : '',
          )
          return Response.json({ ok: true })
        } catch (error) {
          const status = (error as { status?: number }).status ?? 500
          return Response.json(
            { error: status < 500 ? (error as Error).message : 'Something went wrong.' },
            { status },
          )
        }
      },
    },
    {
      // The image-check worklist of the signed-in person (F-020, SCR-108, A-061). Reads only.
      path: '/media-worklist',
      method: 'get',
      handler: async (req) => {
        if (!req.user) return Response.json({ error: 'Sign in first.' }, { status: 401 })
        const user = await req.payload.findByID({
          collection: 'users',
          id: req.user.id,
          depth: 1,
          overrideAccess: true,
        })
        if (!mayCheckImages(user as never))
          return Response.json({ error: 'Your roles do not let you edit images.' }, { status: 403 })
        const q = req.searchParams
        const list = await mediaWorklistFor(req.payload, user as never, {
          first: (q.get('first') ?? '')
            .split(',')
            .map((s) => s.trim())
            .filter(Boolean),
          offset: Number(q.get('offset') ?? 0) || 0,
          limit: Number(q.get('limit') ?? 0) || undefined,
        })
        // File names and draft titles: never kept by a shared cache.
        return Response.json(list, { headers: { 'Cache-Control': 'private, no-store' } })
      },
    },
    {
      path: '/work-queue',
      method: 'get',
      handler: async (req) => {
        if (!req.user) return Response.json({ error: 'Sign in first.' }, { status: 401 })
        const user = await req.payload.findByID({
          collection: 'users',
          id: req.user.id,
          depth: 1,
          overrideAccess: true,
        })
        return Response.json({
          ...(await workQueue(req.payload, user as never)),
          // Scheduled steps that did not happen, until a publisher dismisses them (F-025, R-052).
          failedSchedules: await failedSchedulesFor(req.payload, user as never),
          // New enquiries of the forms this person's role handles (F-028, AC-038).
          enquiries: await newEnquiriesFor(req.payload, user as never),
        })
      },
    },
  ],
  collections: [
    Pages,
    Stories,
    StoryCategories,
    StoryTags,
    People,
    Media,
    Redirects,
    Forms,
    FormSubmissions,
    Users,
    Roles,
    Sites,
    SiteSettings,
    Workflows,
    WorkflowEvents,
    PublishSchedules,
    ConfigChanges,
    ConfigValues,
    OutboxMessages,
    OutboxAttempts,
    AuditEvents,
    // Last, so the database's generated index names of earlier collections stay as they are.
    Documents,
    DocumentFiles,
    Events,
    Publications,
    MigrationInventory,
    Testimonials,
    // Milestone 2: the payment module (F-038, D-098).
    LegalEntities,
    Payments,
    PaymentEvents,
    DevGatewayCharges,
    // Fundraising (F-039 to F-041).
    Funds,
    Donations,
    Receipts,
    // The shop (F-045 to F-049).
    ProductCategories,
    Products,
    Orders,
    OrderEvents,
    StockAdjustments,
  ],
  // Default sites and roles (A-005, D-023), the append-only audit table (D-021), and the database
  // rule that one active system administrator always remains (F-022).
  onInit: async (payload) => {
    registerMailer(payload)
    registerAuditWriter(payload)
    await installAuditProtection(payload)
    await ensureAccessDefaults(payload)
    await installAdministrationGuard(payload)
    await ensureWorkflowDefaults(await createLocalReq({}, payload))
    await ensureSiteSettingsDefaults(payload)
    await ensureLegalEntities(payload)
  },
  // Outbound mail (F-026, D-077): SMTP as no-reply@iman.academy only when the credential is set
  // outside local development and tests. Otherwise no adapter: src/modules/notify/mailer.ts never
  // calls Payload's console fallback, so no message text reaches a log.
  ...(deliveryMode(env) === 'smtp'
    ? {
        email: nodemailerAdapter({
          defaultFromAddress: env.EMAIL_FROM_ADDRESS,
          defaultFromName: env.EMAIL_FROM_NAME,
          skipVerify: true,
          transportOptions: {
            host: env.SMTP_HOST,
            port: env.SMTP_PORT,
            secure: env.SMTP_PORT === 465,
            // Never fall back to plain text on another port (review of 2026-09-26, note 8).
            requireTLS: true,
            auth: { user: env.EMAIL_FROM_ADDRESS, pass: env.EMAIL_PROVIDER_CREDENTIAL },
          },
        }),
      }
    : {}),
  editor: lexicalEditor(),
  graphQL: {
    disable: true,
  },
  secret: env.PAYLOAD_SECRET,
  // Image sizes of the media library (F-020, D-087).
  sharp,
  serverURL: env.SITE_URL_MAIN,
  typescript: {
    outputFile: path.resolve(dirname, 'payload-types.ts'),
  },
  db: postgresAdapter({
    pool: {
      connectionString: databaseConnectionString(env),
    },
    migrationDir: path.resolve(dirname, 'migrations'),
    // Schema push is for local development and tests only; every other environment migrates.
    push: env.IADP_ENV === 'local' || env.IADP_ENV === 'test',
  }),
  telemetry: false,
})
