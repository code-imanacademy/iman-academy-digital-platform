// Author: M Azim Abdul Majeed | Assisted-by: Claude Code | Created: 2026-10-06T08:40Z | Version: 1
// Programmes (F-011, R-071, AC-015): what a programme needs before it is published, the range it
// shows, and the facts and cards as rendered: under the page's one h1, with a safe call to action.
import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'

import { ProgrammeFacts, ProgrammeGrid } from '../../components/site/programmes'
import { PROGRAMME_CTA_DEFAULT, missingProgrammeFacts, programmeRange } from './programmes'

const complete = {
  ageRange: 'Ages 2 to 5',
  yearRange: null,
  curriculum: 'Play-based learning in the spirit of NAEYC practice.',
  outcomes: [{ id: 'a', text: 'Reads simple words' }],
  callToAction: { ...PROGRAMME_CTA_DEFAULT },
}

describe('missingProgrammeFacts (AC-015)', () => {
  it('needs nothing more of a complete programme', () => {
    expect(missingProgrammeFacts(complete)).toEqual([])
    expect(
      missingProgrammeFacts({ ...complete, ageRange: '', yearRange: 'Grades 1 to 5' }),
    ).toEqual([])
  })

  it('names each missing fact', () => {
    expect(missingProgrammeFacts(null)).toEqual([
      'an age range or a year range',
      'a curriculum summary',
      'a call to action with a safe link',
    ])
    expect(missingProgrammeFacts({ ...complete, curriculum: '  ', ageRange: ' ' })).toEqual([
      'an age range or a year range',
      'a curriculum summary',
    ])
  })

  it('refuses a call to action that is not a safe link', () => {
    for (const href of ['javascript:alert(1)', 'http://example.org/', ''])
      expect(
        missingProgrammeFacts({ ...complete, callToAction: { label: 'Apply', href } }),
      ).toEqual(['a call to action with a safe link'])
  })
})

describe('programmeRange', () => {
  it('shows the ages, the years, or both', () => {
    expect(programmeRange({ ageRange: 'Ages 2 to 5', yearRange: null })).toBe('Ages 2 to 5')
    expect(programmeRange({ ageRange: 'Ages 5 to 10', yearRange: 'Grades 1 to 5' })).toBe(
      'Ages 5 to 10 · Grades 1 to 5',
    )
    expect(programmeRange(null)).toBe('')
  })
})

describe('the programme facts (SCR-004, AC-015)', () => {
  const html = renderToStaticMarkup(<ProgrammeFacts facts={complete as never} />)

  it('show the range, the curriculum summary, the outcomes and the admissions call to action', () => {
    expect(html).toContain('Ages 2 to 5')
    expect(html).toContain('Play-based learning')
    expect(html).toContain('<li>Reads simple words</li>')
    expect(html).toContain(`href="${PROGRAMME_CTA_DEFAULT.href}"`)
    expect(html).toContain(PROGRAMME_CTA_DEFAULT.label)
  })

  it('add no h1 of their own (R-068)', () => {
    expect(html).not.toContain('<h1')
    expect(html).toContain('<h2')
  })

  it('render an unsafe stored link as "#"', () => {
    const unsafe = renderToStaticMarkup(
      <ProgrammeFacts
        facts={
          { ...complete, callToAction: { label: 'Apply', href: 'javascript:alert(1)' } } as never
        }
      />,
    )
    expect(unsafe).toContain('href="#"')
    expect(unsafe).not.toContain('javascript:')
  })
})

describe('the programme cards', () => {
  it('link each programme with its range', () => {
    const html = renderToStaticMarkup(
      <ProgrammeGrid
        programmes={[
          {
            id: 1,
            title: 'Early Years',
            href: '/en/explore/early-years',
            range: 'Ages 2 to 5',
            curriculum: 'Play.',
            image: null,
          },
          {
            id: 2,
            title: 'Primary Years',
            href: '/en/explore/primary-years',
            range: 'Grades 1 to 5',
            curriculum: '',
            image: null,
          },
        ]}
      />,
    )
    expect(html).toContain('href="/en/explore/early-years"')
    expect(html).toContain('href="/en/explore/primary-years"')
    expect(html.match(/<h3/g)).toHaveLength(2)
    expect(html).toContain('Grades 1 to 5')
  })

  it('say so when there are none', () => {
    expect(renderToStaticMarkup(<ProgrammeGrid programmes={[]} />)).toContain('No programmes yet.')
  })
})
