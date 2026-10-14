// Author: M Azim Abdul Majeed | Assisted-by: Claude Code | Created: 2026-10-06T06:20Z | Version: 1
// The operations application link (F-033, R-093, AC-045): shown only for a configured https
// address, with its configured words or the default, and drawn once in the footer.
import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'

import { SiteFooter } from '../../components/site/SiteChrome'
import { OPERATIONS_LINK_DEFAULT_LABEL, toOperationsLink } from './operations-link'

describe('toOperationsLink (R-093)', () => {
  it('shows no link while no address is configured', () => {
    expect(toOperationsLink(null, 'School portal')).toBeNull()
    expect(toOperationsLink('', null)).toBeNull()
  })

  it('shows no link for an address that is not https', () => {
    for (const url of [
      'http://apps.example.org/',
      'javascript:alert(1)',
      '/staff',
      'ftp://x.example.org/',
    ])
      expect(toOperationsLink(url, 'School portal')).toBeNull()
  })

  it('uses the configured words, or the default when none are set', () => {
    expect(toOperationsLink('https://apps.example.org/', ' School portal ')).toEqual({
      href: 'https://apps.example.org/',
      label: 'School portal',
    })
    expect(toOperationsLink('https://apps.example.org/', null)?.label).toBe(
      OPERATIONS_LINK_DEFAULT_LABEL,
    )
  })
})

describe('the footer (R-093)', () => {
  it('carries exactly one operations link when one is configured', () => {
    const html = renderToStaticMarkup(
      <SiteFooter
        siteName="Iman Academy"
        operationsLink={{ href: 'https://apps.example.org/', label: 'School portal' }}
      />,
    )
    expect(html.match(/href="https:\/\/apps\.example\.org\/"/g)?.length).toBe(1)
    expect(html).toContain('>School portal</a>')
  })

  it('carries none when none is configured', () => {
    const html = renderToStaticMarkup(<SiteFooter siteName="Iman Academy" operationsLink={null} />)
    expect(html).not.toContain(OPERATIONS_LINK_DEFAULT_LABEL)
    expect(html).not.toContain('apps.example.org')
  })
})
