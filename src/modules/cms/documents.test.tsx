// Author: M Azim Abdul Majeed | Assisted-by: Claude Code | Created: 2026-10-06T14:55Z | Version: 1
// Documents and downloads (F-018, R-078): the list shows each document at its stable address with
// its effective date, says it is a PDF to screen readers, and adds no h1 of its own.
import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'

import { DocumentList } from '../../components/site/documents'
import { documentHref } from './documents'

describe('the document list (SCR-021)', () => {
  const html = renderToStaticMarkup(
    <DocumentList
      documents={[
        {
          id: 1,
          title: 'Synthetic admission form',
          href: documentHref('admission-form'),
          summary: 'Fill in and bring to the school office.',
          category: 'admissions',
          effectiveDate: '2026-01-01T00:00:00.000Z',
        },
      ]}
    />,
  )

  it('links each document at its address, with its summary and effective date', () => {
    expect(html).toContain('href="/en/documents/admission-form"')
    expect(html).toContain('Fill in and bring to the school office.')
    expect(html).toContain('In effect from')
    expect(html).toContain('1 January 2026')
  })

  it('tells screen readers the link is a PDF, and adds no h1', () => {
    expect(html).toContain('(PDF)')
    expect(html).not.toContain('<h1')
  })

  it('says so when there are none', () => {
    expect(renderToStaticMarkup(<DocumentList documents={[]} />)).toContain('No documents yet.')
  })
})
