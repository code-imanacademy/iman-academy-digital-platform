// Author: M Azim Abdul Majeed | Assisted-by: Claude Code | Created: 2026-10-20T10:30Z | Version: 1
// Site search results (SCR-024, F-029, R-089, AC-040, A-063): a plain GET form and the published
// public pages, stories, events and publications of the request's site that match, best first
// (src/modules/cms/search.ts). Works without JavaScript. Never indexed: a results page is not
// content. While search is off for the site (site.search.enabled), the address is not found.
import type { Metadata } from 'next'
import { notFound } from 'next/navigation'

import { SiteFooter, SiteHeader } from '../../../../components/site/SiteChrome'
import { publicContext } from '../../../../modules/cms/public-context'
import { MAX_QUERY, normaliseQuery, searchSite } from '../../../../modules/cms/search'

export const dynamic = 'force-dynamic'

type Props = { searchParams: Promise<{ q?: string | string[] }> }

export async function generateMetadata(): Promise<Metadata> {
  const { suffix } = await publicContext()
  return { title: `Search | ${suffix}`, robots: { index: false, follow: true } }
}

export default async function SearchPage({ searchParams }: Props) {
  const { payload, site, settings, operationsLink, search } = await publicContext()
  if (!site || !search) notFound()
  const q = normaliseQuery((await searchParams).q)
  const results = q.length >= 2 ? await searchSite(payload, site.id, q) : []
  return (
    <>
      <SiteHeader siteName={site.name} settings={settings} search={search} />
      <main id="main" className="mx-auto max-w-(--container-max) px-[5vw] py-12">
        <h1 className="text-h1 font-bold text-primary">Search</h1>
        <form action="/en/search" method="get" role="search" className="mt-6 flex max-w-2xl gap-3">
          <label htmlFor="search-q" className="sr-only">
            Search the {site.name} website
          </label>
          <input
            id="search-q"
            name="q"
            type="search"
            defaultValue={q}
            maxLength={MAX_QUERY}
            className="min-h-12 w-full rounded-lg border border-border bg-background px-4 text-body"
          />
          <button
            type="submit"
            className="rounded-full bg-primary px-6 py-3 text-button font-bold text-primary-foreground hover:bg-surface-dark"
          >
            Search
          </button>
        </form>
        {q.length === 1 && <p className="mt-6">Type at least two letters.</p>}
        {q.length >= 2 && (
          <section aria-live="polite" className="mt-8 max-w-3xl">
            <h2 className="text-h3 font-bold">
              {results.length === 0
                ? `Nothing found for “${q}”`
                : `${results.length} ${results.length === 1 ? 'result' : 'results'} for “${q}”`}
            </h2>
            {results.length === 0 ? (
              <p className="mt-3">
                Try other words, or go to the{' '}
                <a className="text-secondary underline" href="/">
                  home page
                </a>
                .
              </p>
            ) : (
              <ol className="mt-4 divide-y divide-border">
                {results.map((r) => (
                  <li key={`${r.collection}-${r.id}`} className="py-4">
                    <p className="text-small text-muted-foreground">{r.kind}</p>
                    <a
                      href={r.href}
                      className="text-h4 font-bold text-primary underline-offset-4 hover:underline"
                    >
                      {r.title}
                    </a>
                    {r.description && <p className="mt-1">{r.description}</p>}
                  </li>
                ))}
              </ol>
            )}
          </section>
        )}
      </main>
      <SiteFooter siteName={site.name} settings={settings} operationsLink={operationsLink} />
    </>
  )
}
