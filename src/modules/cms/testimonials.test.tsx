// Author: M Azim Abdul Majeed | Assisted-by: Claude Code | Created: 2026-10-15T09:30Z | Version: 1
// Testimonials (F-015, R-075, AC-019): only recorded consent may be published, and the refusal
// names what is missing; the cards show each quote with the name it is shown under, add no heading
// of their own, and say so when there is nothing to show.
import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'

import { TestimonialList } from '../../components/site/testimonials'
import { CONSENT_STATES, consentProblem } from './testimonials'

describe('the consent rule (AC-019)', () => {
  it('lets only recorded consent through', () => {
    expect(consentProblem('recorded')).toBeNull()
    expect(consentProblem('not-recorded')).toMatch(/Record the contributor’s consent/)
    expect(consentProblem('withdrawn')).toMatch(/withdrawn/)
    expect(consentProblem(undefined)).toMatch(/Record the contributor’s consent/)
  })

  it('has the three states of MG-012', () => {
    expect(CONSENT_STATES.map((s) => s.value)).toEqual(['recorded', 'not-recorded', 'withdrawn'])
  })
})

describe('the testimonial cards (SCR-014)', () => {
  const html = renderToStaticMarkup(
    <TestimonialList
      testimonials={[
        {
          id: 1,
          quote: 'A synthetic quote.',
          contributorName: 'Parent of a synthetic student',
          contributorType: 'parent',
          image: null,
        },
      ]}
    />,
  )

  it('show the quote and who it is from', () => {
    expect(html).toContain('<blockquote')
    expect(html).toContain('A synthetic quote.')
    expect(html).toContain('<figcaption')
    expect(html).toContain('Parent of a synthetic student')
  })

  it('add no heading of their own (R-068)', () => {
    expect(html).not.toMatch(/<h[1-6]/)
  })

  it('say so when there is nothing to show', () => {
    expect(renderToStaticMarkup(<TestimonialList testimonials={[]} />)).toContain(
      'No testimonials yet.',
    )
  })
})
