// Author: M Azim Abdul Majeed | Assisted-by: Claude Code | Created: 2026-10-06T18:10Z | Version: 1
// The publications catalogue (F-017, R-077, AC-021): ISBN checking, the structured data, and the
// header and cards as rendered: title, authors, edition and ISBN shown, one h1, and no purchase or
// download control in Milestone 1.
import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'

import { PublicationGrid, PublicationHeader } from '../../components/site/publications'
import type { Publication } from '../../payload-types'
import { normaliseIsbn, publicationLd } from './publications'

const publication = (over: Partial<Publication> = {}): Publication =>
  ({
    id: 1,
    title: 'Synthetic stories of the prophets',
    slug: 'synthetic-stories',
    site: 1,
    authors: 'Synthetic Author',
    edition: 'Second edition',
    isbn: '9780306406157',
    year: 2024,
    summary: 'A synthetic book.',
    updatedAt: '2026-10-06T00:00:00.000Z',
    createdAt: '2026-10-06T00:00:00.000Z',
    ...over,
  }) as Publication

describe('normaliseIsbn', () => {
  it('accepts a valid ISBN-13 or ISBN-10, with or without hyphens and spaces', () => {
    expect(normaliseIsbn('978-0-306-40615-7')).toBe('9780306406157')
    expect(normaliseIsbn('0 306 40615 2')).toBe('0306406152')
    expect(normaliseIsbn('0-8044-2957-x')).toBe('080442957X')
  })

  it('refuses a wrong check digit, a wrong length or text', () => {
    for (const bad of ['978-0-306-40615-8', '0-306-40615-3', '12345', 'not an isbn', ''])
      expect(normaliseIsbn(bad)).toBeNull()
  })
})

describe('the publication page (SCR-016, AC-021)', () => {
  const html = renderToStaticMarkup(<PublicationHeader publication={publication()} />)

  it('shows the title, authors, edition and ISBN', () => {
    for (const text of [
      'Synthetic stories of the prophets',
      'Synthetic Author',
      'Second edition',
      '9780306406157',
    ])
      expect(html).toContain(text)
    expect(html.match(/<h1/g)).toHaveLength(1)
  })

  it('offers no purchase or download control in Milestone 1', () => {
    expect(html).not.toMatch(/buy|basket|cart|download|price/i)
    expect(html).not.toContain('<button')
  })
})

describe('the publication cards (SCR-015)', () => {
  it('link each publication with its authors, or say there are none', () => {
    const html = renderToStaticMarkup(
      <PublicationGrid
        publications={[
          {
            id: 1,
            title: 'Synthetic book',
            href: '/en/news-and-stories/publications/synthetic-book',
            authors: 'Synthetic Author',
            edition: null,
            year: 2024,
            cover: null,
          },
        ]}
      />,
    )
    expect(html).toContain('href="/en/news-and-stories/publications/synthetic-book"')
    expect(html).toContain('Synthetic Author')
    expect(html).not.toMatch(/buy|download/i)
    expect(renderToStaticMarkup(<PublicationGrid publications={[]} />)).toContain(
      'No publications yet.',
    )
  })
})

describe('publicationLd', () => {
  it('describes the book with its ISBN and edition', () => {
    expect(publicationLd('https://example.test', publication())).toMatchObject({
      '@type': 'Book',
      name: 'Synthetic stories of the prophets',
      isbn: '9780306406157',
      bookEdition: 'Second edition',
      url: 'https://example.test/en/news-and-stories/publications/synthetic-stories',
    })
  })
})
