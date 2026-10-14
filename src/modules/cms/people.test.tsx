// Author: M Azim Abdul Majeed | Assisted-by: Claude Code | Created: 2026-10-06T10:00Z | Version: 1
// People profiles (F-014, R-074): the cards show the name, role, department and biography, add no
// h1 of their own, and say so when a list has nobody to show.
import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'

import { PeopleGrid } from '../../components/site/people'
import { PEOPLE_LISTS } from './people'

describe('the people cards (SCR-019)', () => {
  const html = renderToStaticMarkup(
    <PeopleGrid
      people={[
        {
          id: 1,
          name: 'Synthetic Teacher',
          role: 'Class teacher',
          department: 'Early Years',
          biography: 'Teaches the youngest class.',
          image: null,
        },
        {
          id: 2,
          name: 'Synthetic Director',
          role: null,
          department: null,
          biography: null,
          image: null,
        },
      ]}
    />,
  )

  it('show each person with their role, department and biography', () => {
    expect(html).toContain('Synthetic Teacher')
    expect(html).toContain('Class teacher, Early Years')
    expect(html).toContain('Teaches the youngest class.')
    expect(html).toContain('Synthetic Director')
  })

  it('add no h1 of their own (R-068)', () => {
    expect(html).not.toContain('<h1')
    expect(html.match(/<h3/g)).toHaveLength(2)
  })

  it('say so when a list has nobody to show', () => {
    expect(renderToStaticMarkup(<PeopleGrid people={[]} />)).toContain('No profiles yet.')
  })
})

describe('the people lists', () => {
  it('are the four lists of A-053', () => {
    expect(PEOPLE_LISTS.map((l) => l.value)).toEqual([
      'educators',
      'leadership',
      'board',
      'trustees',
    ])
  })
})
