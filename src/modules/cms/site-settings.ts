// Author: M Azim Abdul Majeed | Assisted-by: Claude Code | Created: 2026-09-27T12:40Z | Version: 3 (2026-10-20: the Trust site's own defaults, F-037, A-064)
// Site settings (F-009, R-069, D-057): each site's menu, footer, social links, banner and search
// defaults, edited by holders of cms.navigation.manage and published without a deployment. The
// defaults below are today's iman.academy menu and footer as the audit recorded them
// (ux/current-site-audit.md section 2.6, reports/audit-2026-09-23.md section 5): the four sections
// and the Admissions call to action of D-057, 42 of the 45 menu links (the 3 "Featured" story links
// are news items and arrive with F-012), and the Academy's own address and section numbers with
// none of the theme's demo text (AC-013). Links point at today's addresses, so nothing is lost
// before the content is migrated (F-032) and the redirect map exists (F-031). Staff change them.
import type { Payload } from 'payload'

export const SITE_SETTINGS = 'site-settings'

export type LinkStyle = 'link' | 'button' | 'card'

export interface MenuLink {
  label: string
  href: string
  description?: string | null
  style?: LinkStyle | null
}

export interface MenuSection {
  label: string
  links: MenuLink[]
}

export interface SiteSettingsData {
  sections: MenuSection[]
  callToAction: { label: string; href: string }
  footer: {
    address?: string | null
    directionsUrl?: string | null
    phones: Array<{ label: string; number: string }>
    links: Array<{ label: string; href: string }>
  }
  social: Array<{ network: string; url: string }>
  banner?: {
    enabled?: boolean | null
    text?: string | null
    href?: string | null
    startsAt?: string | null
    endsAt?: string | null
  } | null
  seo?: { titleSuffix?: string | null; defaultDescription?: string | null } | null
}

const link = (label: string, href: string, extra: Partial<MenuLink> = {}): MenuLink => ({
  label,
  href,
  style: 'link',
  ...extra,
})

export const DEFAULT_MAIN_SETTINGS: SiteSettingsData = {
  sections: [
    {
      label: 'Explore',
      links: [
        link('Our Founding', '/en/explore/our-founding'),
        link('Our Identity', '/en/explore/our-identity'),
        link('Our Learners', '/en/explore/our-learners'),
        link('Our Educators', '/en/explore/our-educators'),
        link('Our Curriculum', '/en/explore/our-curriculum'),
        link('Our Alumni', '/en/explore/our-alumni'),
        link('Our Gallery', '/en/explore/our-gallery'),
        link('Admissions', '/en/explore/admissions-page', { style: 'button' }),
        link('Iman Academy Trust', '/en/explore/iman-academy-trust', { style: 'button' }),
        link('Early Years', '/en/explore/early-years', {
          style: 'card',
          description: 'Ages 2 to 5',
        }),
        link('Primary Years', '/en/explore/primary-years', { style: 'card' }),
        link('Middle Years', '/en/explore/middle-years', {
          style: 'card',
          description: 'Ages 11 to 13',
        }),
        link('Senior Years', '/en/explore/senior-years', {
          style: 'card',
          description: 'IGCSE and IAL',
        }),
      ],
    },
    {
      label: 'Student Life',
      links: [
        link('Performing & Visual Arts', '/en/student-life/performing-arts'),
        link('Fitness & Sports', '/en/student-life/fitness-sports'),
        link('The Academic', '/en/student-life/the-academic'),
        link('The Entrepreneur', '/en/student-life/the-entrepreneur'),
        link('The Film-maker', '/en/student-life/the-filmmaker'),
        link('The Leader', '/en/student-life/the-leader'),
        link('The Community Helper', '/en/student-life/the-community-helper'),
        link('The Author', '/en/student-life/the-author'),
        link('The Learning Pathways', '/en/student-life/learning-pathways'),
      ],
    },
    {
      label: 'News & Stories',
      links: [
        link('Trainings', '/en/news-and-stories/trainings'),
        link('Achievements', '/en/news-and-stories/achievements'),
        link('Publications', '/en/news-and-stories/publications'),
        link('Parents As Partners', '/en/news-and-stories/parents-as-partners'),
        link('Ink of Iman', '/en/news-and-stories/ink-of-iman'),
        link('Alumni Journeys', '/en/news-and-stories/alumni-journeys'),
        link('Testimonials', '/en/news-and-stories/testimonials'),
        link('Events', '/en/news-and-stories/events'),
      ],
    },
    {
      label: 'Support Us',
      links: [
        link('Support Iman Academy', '/en/support-us'),
        link('Iman Academy Fund', '/en/support-us/iman-academy-fund'),
        link('Corporate Sponsorship', '/en/support-us/corporate-sponsorship'),
        link('Financial Aid (Bursary)', '/en/support-us/financial-aid'),
        link('Baraqah Blessings', '/en/support-us/baraqah-blessings'),
        link('Endowment', '/en/support-us/endowments'),
        link('Zakat', '/en/support-us/zakat'),
        link('Legacy Giving', '/en/support-us/legacy-giving'),
        // Online donations arrive in Milestone 2 (F-040); until then this leads to Support Us.
        link('Donate Now', '/en/support-us', { style: 'button' }),
        link('Volunteer', '/en/support-us/volunteer'),
        link('MFA (Mothers for Iman Academy)', '/en/support-us/mfa'),
        link('Fee Concession Policy', '/en/support-us/fee-concession-policy'),
      ],
    },
  ],
  callToAction: { label: 'Admissions', href: '/en/explore/admissions-page' },
  footer: {
    address: '145 Kawdana Road, Dehiwela 10350, Sri Lanka',
    // Today's footer has a Google Maps directions link to this address (audit 2026-09-23 section
    // 3.3; its exact URL was not recorded). This is Google's standard directions link to it.
    directionsUrl:
      'https://www.google.com/maps/dir/?api=1&destination=145+Kawdana+Road%2C+Dehiwela+10350%2C+Sri+Lanka',
    phones: [
      { label: 'Pre-School', number: '071 999 2020' },
      { label: 'Primary Section', number: '071 999 2020' },
      { label: 'Girls Section', number: '0716 111 666' },
      { label: 'Boys Section', number: '0716 111 999' },
    ],
    links: [
      { label: 'Admissions', href: '/en/explore/admissions-page' },
      { label: 'Iman Academy Trust', href: '/en/explore/iman-academy-trust' },
      { label: 'Support Us', href: '/en/support-us' },
    ],
  },
  social: [],
  banner: { enabled: false },
  seo: { titleSuffix: 'Iman Academy', defaultDescription: null },
}

/**
 * The Trust site's own menu and footer (F-037, R-097, A-064): a start that staff replace, with no
 * Academy section numbers or address (the Trust's own are not known) and no money links (F-044,
 * Milestone 2). The Trust's pages are still on the main site under /en/explore/iman-academy-trust
 * until the owner moves them (U-052).
 */
export const DEFAULT_TRUST_SETTINGS: SiteSettingsData = {
  sections: [{ label: 'The Trust', links: [link('Home', '/')] }],
  callToAction: { label: 'Visit Iman Academy', href: 'https://iman.academy/' },
  footer: { address: null, directionsUrl: null, phones: [], links: [] },
  social: [],
  banner: { enabled: false },
  seo: { titleSuffix: 'Iman Academy Trust', defaultDescription: null },
}

const DEFAULTS: Record<string, SiteSettingsData> = {
  main: DEFAULT_MAIN_SETTINGS,
  trust: DEFAULT_TRUST_SETTINGS,
}

/** Whether the banner shows now: switched on, with text, inside its optional window. Pure. */
export function bannerIsLive(banner: SiteSettingsData['banner'], now = new Date()): boolean {
  if (!banner?.enabled || !banner.text?.trim()) return false
  if (banner.startsAt && new Date(banner.startsAt).getTime() > now.getTime()) return false
  if (banner.endsAt && new Date(banner.endsAt).getTime() <= now.getTime()) return false
  return true
}

/** A phone number as a tel: link target: digits and a leading +, nothing else. Pure. */
export function telHref(number: string): string {
  return `tel:${number.replace(/[^\d+]/g, '')}`
}

/** The published settings of a site, read with the public's access, or null. */
export async function publishedSettings(payload: Payload, siteId: number | string) {
  const found = await payload.find({
    collection: SITE_SETTINGS,
    where: { site: { equals: siteId } },
    limit: 1,
    depth: 0,
    overrideAccess: false,
  })
  return (found.docs[0] as unknown as SiteSettingsData | undefined) ?? null
}

/** Creates each site's settings from its defaults when it has none (start-up, idempotent). */
export async function ensureSiteSettingsDefaults(payload: Payload): Promise<void> {
  const sites = await payload.find({
    collection: 'sites',
    where: { key: { in: Object.keys(DEFAULTS) } },
    limit: Object.keys(DEFAULTS).length,
    depth: 0,
    overrideAccess: true,
  })
  for (const site of sites.docs) {
    const existing = await payload.find({
      collection: SITE_SETTINGS,
      where: { site: { equals: site.id } },
      limit: 1,
      depth: 0,
      draft: true,
      overrideAccess: true,
    })
    if (existing.docs.length) continue
    await payload.create({
      collection: SITE_SETTINGS,
      data: { site: site.id, ...DEFAULTS[site.key as string], _status: 'published' } as never,
      overrideAccess: true,
    })
  }
}
