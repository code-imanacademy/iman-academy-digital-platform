// Author: M Azim Abdul Majeed | Assisted-by: Claude Code | Created: 2026-09-24T06:50Z | Version: 7 (2026-10-05: the trusted client-address header, F-028 review)
// Environment values, validated once at start-up (architecture section 3, the system module).
// Names follow engineering/environments.md sections 4 and 5. Secrets are read here and nowhere
// else, and a validation error names the key, never its value (R-040).
import { z } from 'zod'

const placeholder = 'change-me-local-only'

const schema = z
  .object({
    IADP_ENV: z.enum(['local', 'test', 'staging', 'production', 'restore-target']),
    DATABASE_HOST: z.string().min(1),
    DATABASE_PORT: z.coerce.number().int().min(1).max(65535).default(5432),
    DATABASE_NAME: z.string().min(1),
    DATABASE_USER: z.string().min(1),
    DB_APP_PASSWORD: z.string().min(1),
    PAYLOAD_SECRET: z.string().min(1),
    // Better Auth signing secret (auth_secret, D-017).
    AUTH_SECRET: z.string().min(1),
    // Staff Google sign-in (D-058). All three, or none: without them Google sign-in is off.
    GOOGLE_CLIENT_ID: z.string().min(1).optional(),
    GOOGLE_OAUTH_CLIENT_SECRET: z.string().min(1).optional(),
    GOOGLE_WORKSPACE_DOMAIN: z.string().min(1).optional(),
    // Required outside local development and tests; see the rule below.
    SITE_URL_MAIN: z.url().optional(),
    // Outbound email (F-026; D-063, D-072, D-077). Local development and tests capture mail and
    // never deliver it. Elsewhere mail is sent by SMTP only when the credential is set; without it,
    // messages wait in the outbox as not sent, visibly (R-052), and direct mail is refused.
    EMAIL_FROM_ADDRESS: z.email().default('no-reply@iman.academy'),
    EMAIL_FROM_NAME: z.string().min(1).default('Iman Academy'),
    SMTP_HOST: z.string().min(1).default('smtp.gmail.com'),
    SMTP_PORT: z.coerce.number().int().min(1).max(65535).default(465),
    // The secret email_provider_credential: the app password of the sending mailbox (D-077).
    EMAIL_PROVIDER_CREDENTIAL: z.string().min(1).optional(),
    // Staging only: the comma-separated addresses mail may reach; anything else is blocked.
    EMAIL_ALLOWLIST: z.string().optional(),
    // The process role of the one image (D-026): web serves requests, worker sends the outbox.
    IADP_ROLE: z.enum(['web', 'worker', 'migrate']).default('web'),
    LOG_LEVEL: z.enum(['debug', 'info', 'warn', 'error']).default('info'),
    // Where the media library keeps its files until F-006 chooses a store (D-086): a folder, on
    // staging a Docker volume shared by web, worker and migrate. Default: media/ in the working
    // directory.
    IADP_MEDIA_DIR: z.string().min(1).optional(),
    // Which request header carries the visitor's address, as set by the one proxy in front (F-028,
    // D-092, AC-039). Name one only where that proxy overwrites it on every request: anything a
    // visitor can send directly is forgeable. 'none': every request counts as one source.
    IADP_CLIENT_IP_HEADER: z.enum(['none', 'x-real-ip', 'x-forwarded-for']).default('none'),
  })
  .superRefine((env, ctx) => {
    // Outside local development and tests, the local placeholders and short secrets are refused.
    const google = [
      env.GOOGLE_CLIENT_ID,
      env.GOOGLE_OAUTH_CLIENT_SECRET,
      env.GOOGLE_WORKSPACE_DOMAIN,
    ]
    if (google.some(Boolean) && !google.every(Boolean)) {
      ctx.addIssue({
        code: 'custom',
        path: ['GOOGLE_CLIENT_ID'],
        message:
          'set GOOGLE_CLIENT_ID, GOOGLE_OAUTH_CLIENT_SECRET and GOOGLE_WORKSPACE_DOMAIN together',
      })
    }
    if (env.IADP_ENV === 'local' || env.IADP_ENV === 'test') return
    // In production, and the restore target treated like it (environments.md), the form rate limit
    // must tell visitors apart, behind the proxy that sets the header (reviews of 2026-10-05).
    if (
      (env.IADP_ENV === 'production' || env.IADP_ENV === 'restore-target') &&
      env.IADP_CLIENT_IP_HEADER === 'none'
    ) {
      ctx.addIssue({
        code: 'custom',
        path: ['IADP_CLIENT_IP_HEADER'],
        message: `IADP_CLIENT_IP_HEADER must name the header the proxy sets in ${env.IADP_ENV}`,
      })
    }
    if (!env.SITE_URL_MAIN) {
      ctx.addIssue({
        code: 'custom',
        path: ['SITE_URL_MAIN'],
        message: `SITE_URL_MAIN must be set in ${env.IADP_ENV}`,
      })
    }
    for (const key of ['DB_APP_PASSWORD', 'PAYLOAD_SECRET', 'AUTH_SECRET'] as const) {
      if (env[key] === placeholder || env[key].length < 32) {
        ctx.addIssue({
          code: 'custom',
          path: [key],
          message: `${key} must be a generated secret of at least 32 characters in ${env.IADP_ENV}`,
        })
      }
    }
  })
  .transform((env) => ({ ...env, SITE_URL_MAIN: env.SITE_URL_MAIN ?? 'http://localhost:3000' }))

export type Env = z.infer<typeof schema>

export function parseEnv(source: Record<string, string | undefined>): Env {
  // KEY= in a .env file means "not set", as in the commented examples of .env.example.
  const cleaned = Object.fromEntries(Object.entries(source).filter(([, v]) => v !== ''))
  const result = schema.safeParse(cleaned)
  if (!result.success) {
    // Only key names and rule messages are reported, so a value can never reach a log.
    const problems = result.error.issues.map((i) => `${i.path.join('.') || '(root)'}: ${i.message}`)
    throw new Error(`Invalid environment:\n  ${problems.join('\n  ')}`)
  }
  return result.data
}

let cached: Env | undefined

/** The process environment, parsed once. */
export function getEnv(): Env {
  cached ??= parseEnv(process.env)
  return cached
}

export function databaseConnectionString(env: Env): string {
  const user = encodeURIComponent(env.DATABASE_USER)
  const password = encodeURIComponent(env.DB_APP_PASSWORD)
  return `postgres://${user}:${password}@${env.DATABASE_HOST}:${env.DATABASE_PORT}/${env.DATABASE_NAME}`
}
