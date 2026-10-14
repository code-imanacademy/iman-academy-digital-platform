// Author: M Azim Abdul Majeed | Assisted-by: Claude Code | Created: 2026-09-27T13:20Z | Version: 1
// Checks of the site shell (F-009): the launched footer carries the Academy's own address and
// section numbers and none of the theme's demo text (AC-013); the default menu keeps the four
// sections and the Admissions call to action (D-057, R-069); the banner shows only inside its
// window; every stored link is rendered safely.
import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'

import {
  DEFAULT_MAIN_SETTINGS,
  bannerIsLive,
  telHref,
  type SiteSettingsData,
} from '../../modules/cms/site-settings'
import { SiteFooter, SiteHeader } from './SiteChrome'

describe('AC-013: the launched footer', () => {
  const html = renderToStaticMarkup(
    <SiteFooter siteName="Iman Academy" settings={DEFAULT_MAIN_SETTINGS} />,
  )

  it("carries the Academy's own address and section phone numbers", () => {
    expect(html).toContain('145 Kawdana Road, Dehiwela 10350, Sri Lanka')
    for (const number of ['071 999 2020', '0716 111 666', '0716 111 999'])
      expect(html).toContain(number)
    expect(html).toContain('href="tel:0716111666"')
  })

  it('carries none of the placeholder strings recorded in the audit (section 5.4)', () => {
    for (const placeholder of ['GDST', 'agile minds', 'Short and Sweet Headlines'])
      expect(html).not.toContain(placeholder)
  })
})

describe('the default menu (D-057, R-069)', () => {
  it('keeps the four sections, in order, and the Admissions call to action', () => {
    expect(DEFAULT_MAIN_SETTINGS.sections.map((s) => s.label)).toEqual([
      'Explore',
      'Student Life',
      'News & Stories',
      'Support Us',
    ])
    expect(DEFAULT_MAIN_SETTINGS.callToAction.label).toBe('Admissions')
  })

  it("holds 42 of the 45 links of today's menu (the 3 featured stories come with F-012)", () => {
    const count = DEFAULT_MAIN_SETTINGS.sections.reduce((n, s) => n + s.links.length, 0)
    expect(count).toBe(42)
  })

  it('renders every section as a button that controls a hidden panel, and the tabs for small screens', () => {
    const html = renderToStaticMarkup(
      <SiteHeader siteName="Iman Academy" settings={DEFAULT_MAIN_SETTINGS} />,
    )
    expect(html.match(/aria-expanded="false"/g)?.length).toBe(5) // 4 sections and the menu toggle
    expect(html.match(/role="tab"/g)?.length).toBe(4)
    expect(html).toContain('Skip to content')
    expect(html).toContain('href="/en/explore/admissions-page"')
  })
})

describe('the banner', () => {
  const now = new Date('2026-10-01T06:00:00Z')
  const banner = (b: SiteSettingsData['banner']) =>
    renderToStaticMarkup(
      <SiteHeader
        siteName="Iman Academy"
        settings={{ ...DEFAULT_MAIN_SETTINGS, banner: b }}
        now={now}
      />,
    )

  it('shows only when switched on, with text, inside its window', () => {
    expect(bannerIsLive({ enabled: true, text: 'Open day on Saturday' }, now)).toBe(true)
    expect(bannerIsLive({ enabled: false, text: 'Open day on Saturday' }, now)).toBe(false)
    expect(bannerIsLive({ enabled: true, text: '  ' }, now)).toBe(false)
    expect(bannerIsLive({ enabled: true, text: 'x', startsAt: '2026-10-02T00:00:00Z' }, now)).toBe(
      false,
    )
    expect(bannerIsLive({ enabled: true, text: 'x', endsAt: '2026-10-01T06:00:00Z' }, now)).toBe(
      false,
    )
    expect(banner({ enabled: true, text: 'Open day on Saturday' })).toContain(
      'Open day on Saturday',
    )
    expect(banner({ enabled: false, text: 'Open day on Saturday' })).not.toContain('Open day')
  })
})

describe('stored links are rendered safely', () => {
  it('a link that is not a site path or https renders as "#"', () => {
    const settings: SiteSettingsData = {
      ...DEFAULT_MAIN_SETTINGS,
      callToAction: { label: 'Apply', href: 'javascript:alert(1)' },
      sections: [{ label: 'Explore', links: [{ label: 'Bad', href: 'data:text/html,x' }] }],
    }
    const html = renderToStaticMarkup(<SiteHeader siteName="Iman Academy" settings={settings} />)
    expect(html).not.toContain('javascript:')
    expect(html).not.toContain('data:text')
  })

  it('a phone number becomes a tel: link of digits only', () => {
    expect(telHref('+94 (71) 999-2020')).toBe('tel:+94719992020')
  })
})
