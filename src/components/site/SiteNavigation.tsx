// Author: M Azim Abdul Majeed | Assisted-by: Claude Code | Created: 2026-09-27T13:00Z | Version: 1
// The main menu (F-009, R-069, D-057): the four sections as dropdowns on wide screens, and on narrow
// screens a full-width panel with the sections as tabs, as today's site has. Each panel follows its
// own button in the page, so keyboard order reaches a panel straight after opening it (today's site
// places them after the footer, ux/current-site-audit.md section 2.6). Escape closes. Every link is
// checked again here: one that is not safe renders as "#".
'use client'

import { useEffect, useId, useRef, useState, type KeyboardEvent } from 'react'

import { isSafeHref } from '../../modules/cms/href'
import type { MenuLink, MenuSection } from '../../modules/cms/site-settings'

const safe = (href: string) => (isSafeHref(href) ? href : '#')

function Links({ links }: { links: MenuLink[] }) {
  const plain = links.filter((l) => (l.style ?? 'link') === 'link')
  const buttons = links.filter((l) => l.style === 'button')
  const cards = links.filter((l) => l.style === 'card')
  return (
    <div className="flex flex-col gap-6">
      {plain.length > 0 && (
        <ul className="grid gap-x-8 gap-y-2 sm:grid-cols-2 lg:grid-cols-3">
          {plain.map((l) => (
            <li key={`${l.label}${l.href}`}>
              <a className="text-primary underline-offset-4 hover:underline" href={safe(l.href)}>
                {l.label}
              </a>
            </li>
          ))}
        </ul>
      )}
      {buttons.length > 0 && (
        <div className="flex flex-wrap gap-3">
          {buttons.map((l) => (
            <a
              key={`${l.label}${l.href}`}
              href={safe(l.href)}
              className="inline-block rounded-full bg-secondary px-5 py-2 text-button font-bold text-secondary-foreground hover:bg-primary"
            >
              {l.label}
            </a>
          ))}
        </div>
      )}
      {cards.length > 0 && (
        <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {cards.map((l) => (
            <li key={`${l.label}${l.href}`}>
              <a
                href={safe(l.href)}
                className="block h-full rounded-lg border border-border bg-muted p-4 hover:border-primary"
              >
                <span className="block font-bold text-primary">{l.label}</span>
                {l.description && (
                  <span className="block text-small text-muted-foreground">{l.description}</span>
                )}
              </a>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}

export function SiteNavigation({ sections }: { sections: MenuSection[] }) {
  const id = useId()
  const [open, setOpen] = useState<number | null>(null)
  const [mobileOpen, setMobileOpen] = useState(false)
  const [tab, setTab] = useState(0)
  const root = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const close = (e: MouseEvent) => {
      if (root.current && !root.current.contains(e.target as Node)) setOpen(null)
    }
    document.addEventListener('mousedown', close)
    return () => document.removeEventListener('mousedown', close)
  }, [])

  const onKey = (e: KeyboardEvent) => {
    if (e.key === 'Escape') {
      setOpen(null)
      setMobileOpen(false)
    }
  }

  const onTabKey = (e: KeyboardEvent, i: number) => {
    const next =
      e.key === 'ArrowRight'
        ? (i + 1) % sections.length
        : e.key === 'ArrowLeft'
          ? (i - 1 + sections.length) % sections.length
          : null
    if (next == null) return
    e.preventDefault()
    setTab(next)
    document.getElementById(`${id}-tab-${next}`)?.focus()
  }

  return (
    <div ref={root} onKeyDown={onKey}>
      {/* Wide screens: one dropdown per section. */}
      <ul className="hidden items-center gap-1 md:flex">
        {sections.map((s, i) => (
          <li key={s.label}>
            <button
              type="button"
              aria-expanded={open === i}
              aria-controls={`${id}-panel-${i}`}
              onClick={() => setOpen(open === i ? null : i)}
              className="rounded-md px-3 py-2 font-bold hover:bg-surface-dark"
            >
              {s.label}
            </button>
            <div
              id={`${id}-panel-${i}`}
              hidden={open !== i}
              className="absolute inset-x-0 top-full z-20 border-t border-border bg-background text-foreground shadow-lg"
            >
              <div className="mx-auto max-w-(--container-max) px-[5vw] py-8">
                <Links links={s.links} />
              </div>
            </div>
          </li>
        ))}
      </ul>

      {/* Narrow screens: a full-width panel with the sections as tabs. */}
      <button
        type="button"
        className="rounded-md px-3 py-2 font-bold md:hidden"
        aria-expanded={mobileOpen}
        aria-controls={`${id}-mobile`}
        onClick={() => setMobileOpen(!mobileOpen)}
      >
        {mobileOpen ? 'Close' : 'Menu'}
      </button>
      <div
        id={`${id}-mobile`}
        hidden={!mobileOpen}
        className="absolute inset-x-0 top-full z-20 min-h-screen bg-background text-foreground md:hidden"
      >
        <div
          role="tablist"
          aria-label="Menu sections"
          className="grid grid-cols-2 border-b border-border"
        >
          {sections.map((s, i) => (
            <button
              key={s.label}
              id={`${id}-tab-${i}`}
              type="button"
              role="tab"
              aria-selected={tab === i}
              aria-controls={`${id}-tabpanel-${i}`}
              tabIndex={tab === i ? 0 : -1}
              onClick={() => setTab(i)}
              onKeyDown={(e) => onTabKey(e, i)}
              className={`px-4 py-3 font-bold ${tab === i ? 'bg-primary text-primary-foreground' : 'text-primary'}`}
            >
              {s.label}
            </button>
          ))}
        </div>
        {sections.map((s, i) => (
          <div
            key={s.label}
            id={`${id}-tabpanel-${i}`}
            role="tabpanel"
            aria-labelledby={`${id}-tab-${i}`}
            hidden={tab !== i}
            className="px-[5vw] py-6"
          >
            <Links links={s.links} />
          </div>
        ))}
      </div>
    </div>
  )
}
