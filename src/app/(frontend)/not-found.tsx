// Author: M Azim Abdul Majeed | Assisted-by: Claude Code | Created: 2026-09-30T06:30Z | Version: 1
// "Page not found" (SCR-025, F-031): the answer to an address with no page and no redirect, inside
// the site's own menu and footer, so a visitor who follows an old link can find their way on
// (verification of 2026-09-28, finding A). The status stays 404.
import type { Metadata } from 'next'

import { SiteFooter, SiteHeader } from '../../components/site/SiteChrome'
import { publicContext } from '../../modules/cms/public-context'

export async function generateMetadata(): Promise<Metadata> {
  const { suffix } = await publicContext()
  return { title: `Page not found | ${suffix}`, robots: { index: false } }
}

export default async function NotFound() {
  const { site, settings, operationsLink, search } = await publicContext()
  const siteName = site?.name ?? 'Iman Academy'
  return (
    <>
      <SiteHeader siteName={siteName} settings={settings} search={search} />
      <main
        id="main"
        className="mx-auto flex min-h-[50vh] max-w-2xl flex-col justify-center gap-4 p-6"
      >
        <h1 className="text-h1 font-bold text-primary">Page not found</h1>
        <p>
          We could not find the page you asked for. It may have moved when the {siteName} website
          was rebuilt.
        </p>
        <p>
          <a className="text-secondary underline" href="/">
            Go to the home page
          </a>{' '}
          or use the menu above.
        </p>
      </main>
      <SiteFooter siteName={siteName} settings={settings} operationsLink={operationsLink} />
    </>
  )
}
