// Author: M Azim Abdul Majeed | Assisted-by: Claude Code | Created: 2026-09-24T15:25Z | Version: 1
// The site header and footer (F-008). The header carries the visible Admissions call to action
// beside the menu (D-057). The four-section menu itself (Explore, Student Life, News and Stories,
// Support Us) comes with navigation, F-009, where its links are content.
import type { ReactNode } from 'react'

export function SiteHeader({ siteName }: { siteName: string }) {
  return (
    <header className="bg-primary text-primary-foreground">
      <div className="mx-auto flex max-w-(--container-max) items-center justify-between gap-4 px-[5vw] py-4">
        <a href="/" className="text-h4 font-extrabold tracking-wide">
          {siteName}
        </a>
        <nav aria-label="Primary">
          <a
            href="/admissions"
            className="inline-block rounded-full bg-accent px-5 py-3 text-button font-bold text-accent-foreground hover:bg-surface-dark"
          >
            Admissions
          </a>
        </nav>
      </div>
    </header>
  )
}

export function SiteFooter({ siteName }: { siteName: string }) {
  return (
    <footer className="mt-16 bg-surface-dark text-surface-dark-foreground">
      <div className="mx-auto max-w-(--container-max) px-[5vw] py-10 text-small">
        © {new Date().getFullYear()} {siteName}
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
