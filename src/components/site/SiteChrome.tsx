// Author: M Azim Abdul Majeed | Assisted-by: Claude Code | Created: 2026-09-24T15:25Z | Version: 4 (2026-10-20: the search link while search is on, F-029, A-063)
// The site header and footer (F-008, F-009). Both are drawn from the site's published settings
// (src/modules/cms/site-settings.ts): the banner, the four-section menu with the visible
// Admissions call to action beside it (D-057), and the footer with the Academy's address, section
// phone numbers and links (AC-013). With no settings published, a site still gets its name and
// the copyright line. Every stored link is checked again here: one that is not safe renders as "#".
// The footer's last line carries the one operations application link when one is configured (F-033).
// The header shows a Search link while site search is on for the site (F-029, A-063).
import type { ReactNode } from 'react'

import { isSafeHref } from '../../modules/cms/href'
import type { OperationsLink } from '../../modules/cms/operations-link'
import { bannerIsLive, telHref, type SiteSettingsData } from '../../modules/cms/site-settings'
import { SiteNavigation } from './SiteNavigation'

const safe = (href: string | null | undefined) => (href && isSafeHref(href) ? href : '#')

export function SiteHeader({
  siteName,
  settings,
  search = false,
  now = new Date(),
}: {
  siteName: string
  settings?: SiteSettingsData | null
  /** Whether site search is on (searchEnabled in src/modules/cms/search.ts). */
  search?: boolean
  now?: Date
}) {
  const banner = settings?.banner
  return (
    <header className="relative bg-primary text-primary-foreground">
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-30 focus:rounded focus:bg-background focus:px-4 focus:py-2 focus:text-primary"
      >
        Skip to content
      </a>
      {bannerIsLive(banner, now) && (
        <div className="bg-accent text-accent-foreground">
          <p className="mx-auto max-w-(--container-max) px-[5vw] py-2 text-small font-bold">
            {banner?.href ? (
              <a className="underline" href={safe(banner.href)}>
                {banner.text}
              </a>
            ) : (
              banner?.text
            )}
          </p>
        </div>
      )}
      <div className="mx-auto flex max-w-(--container-max) items-center justify-between gap-4 px-[5vw] py-4">
        <a href="/" className="text-h4 font-extrabold tracking-wide">
          {siteName}
        </a>
        <nav aria-label="Primary" className="flex items-center gap-3">
          {settings?.sections?.length ? <SiteNavigation sections={settings.sections} /> : null}
          {search && (
            <a href="/en/search" className="px-2 py-3 font-bold underline-offset-4 hover:underline">
              Search
            </a>
          )}
          {settings?.callToAction?.label && (
            <a
              href={safe(settings.callToAction.href)}
              className="inline-block rounded-full bg-accent px-5 py-3 text-button font-bold text-accent-foreground hover:bg-surface-dark"
            >
              {settings.callToAction.label}
            </a>
          )}
        </nav>
      </div>
    </header>
  )
}

export function SiteFooter({
  siteName,
  settings,
  operationsLink,
}: {
  siteName: string
  settings?: SiteSettingsData | null
  operationsLink?: OperationsLink | null
}) {
  const footer = settings?.footer
  return (
    <footer className="mt-16 bg-surface-dark text-surface-dark-foreground">
      <div className="mx-auto grid max-w-(--container-max) gap-8 px-[5vw] py-10 md:grid-cols-3">
        {footer?.address && (
          <div>
            <h2 className="mb-2 font-bold">Visit us</h2>
            <address className="not-italic">{footer.address}</address>
            {footer.directionsUrl && (
              <a className="underline" href={safe(footer.directionsUrl)}>
                Get directions
              </a>
            )}
          </div>
        )}
        {footer?.phones?.length ? (
          <div>
            <h2 className="mb-2 font-bold">Call us</h2>
            <ul>
              {footer.phones.map((p) => (
                <li key={`${p.label}${p.number}`}>
                  {p.label}:{' '}
                  <a className="underline" href={telHref(p.number)}>
                    {p.number}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        ) : null}
        {footer?.links?.length || settings?.social?.length ? (
          <div>
            <h2 className="mb-2 font-bold">Links</h2>
            <ul>
              {footer?.links?.map((l) => (
                <li key={`${l.label}${l.href}`}>
                  <a className="underline" href={safe(l.href)}>
                    {l.label}
                  </a>
                </li>
              ))}
              {settings?.social?.map((s) => (
                <li key={s.url}>
                  <a className="underline" href={safe(s.url)} rel="noopener noreferrer">
                    {s.network}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        ) : null}
      </div>
      <div className="mx-auto flex max-w-(--container-max) flex-wrap items-center justify-between gap-4 px-[5vw] pb-10 text-small">
        <span>
          © {new Date().getFullYear()} {siteName}
        </span>
        {operationsLink && (
          <a
            className="inline-block rounded-full border border-current px-4 py-2 font-bold"
            href={safe(operationsLink.href)}
            rel="noopener"
          >
            {operationsLink.label}
          </a>
        )}
      </div>
    </footer>
  )
}

export function Section({ children, muted = false }: { children: ReactNode; muted?: boolean }) {
  return (
    <section className={muted ? 'bg-muted' : undefined}>
      <div className="mx-auto max-w-(--container-max) px-[5vw] py-10">{children}</div>
    </section>
  )
}
