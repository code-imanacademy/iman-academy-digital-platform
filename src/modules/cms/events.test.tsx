// Author: M Azim Abdul Majeed | Assisted-by: Claude Code | Created: 2026-10-06T16:40Z | Version: 1
// Events (F-013, R-073, AC-017): when an event counts as past, how its date reads in Sri Lanka's
// time, when the registration link is offered, its structured data, and the header and cards as
// rendered (one h1, the status shown, no link to register for a past or cancelled event).
import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'

import { EventGrid, EventHeader } from '../../components/site/events'
import type { Event } from '../../payload-types'
import { eventLd, formatEventWhen, isUpcoming, registrationLink } from './events'

const event = (over: Partial<Event> = {}): Event =>
  ({
    id: 1,
    title: 'Synthetic sports day',
    slug: 'synthetic-sports-day',
    site: 1,
    startsAt: '2026-11-14T03:30:00.000Z',
    endsAt: '2026-11-14T08:30:00.000Z',
    eventStatus: 'scheduled',
    venue: 'Synthetic field',
    audience: 'Synthetic parents',
    summary: 'A synthetic day of games.',
    registration: { state: 'open', url: '/en/register' },
    updatedAt: '2026-10-06T00:00:00.000Z',
    createdAt: '2026-10-06T00:00:00.000Z',
    ...over,
  }) as Event

describe('isUpcoming (AC-017)', () => {
  it('is upcoming until its end, and past after it', () => {
    const e = event()
    expect(isUpcoming(e, new Date('2026-11-14T08:29:00.000Z'))).toBe(true)
    expect(isUpcoming(e, new Date('2026-11-14T08:30:00.000Z'))).toBe(true)
    expect(isUpcoming(e, new Date('2026-11-14T08:31:00.000Z'))).toBe(false)
  })

  it('with no end, ends when it starts', () => {
    const e = event({ endsAt: null })
    expect(isUpcoming(e, new Date('2026-11-14T03:31:00.000Z'))).toBe(false)
  })
})

describe('formatEventWhen', () => {
  it("reads in Sri Lanka's time, as one day or two", () => {
    expect(formatEventWhen('2026-11-14T03:30:00.000Z', '2026-11-14T08:30:00.000Z')).toBe(
      'Saturday 14 November 2026, 9:00 am to 2:00 pm',
    )
    expect(formatEventWhen('2026-11-14T03:30:00.000Z', '2026-11-15T08:30:00.000Z')).toBe(
      'Saturday 14 November 2026, 9:00 am to Sunday 15 November 2026, 2:00 pm',
    )
  })
})

describe('registrationLink', () => {
  it('is offered only while registration is open, never for a cancelled event or an unsafe link', () => {
    expect(registrationLink(event())).toBe('/en/register')
    expect(
      registrationLink(event({ registration: { state: 'full', url: '/en/register' } })),
    ).toBeNull()
    expect(registrationLink(event({ eventStatus: 'cancelled' }))).toBeNull()
    expect(
      registrationLink(event({ registration: { state: 'open', url: 'javascript:alert(1)' } })),
    ).toBeNull()
  })
})

describe('eventLd', () => {
  it('describes the event for search engines, with its status and place', () => {
    const ld = eventLd('https://example.test', event({ eventStatus: 'postponed' }))
    expect(ld).toMatchObject({
      '@type': 'Event',
      name: 'Synthetic sports day',
      startDate: '2026-11-14T03:30:00.000Z',
      eventStatus: 'https://schema.org/EventPostponed',
      location: { '@type': 'Place', name: 'Synthetic field' },
      url: 'https://example.test/en/news-and-stories/events/synthetic-sports-day',
    })
  })
})

describe('the event header (SCR-013)', () => {
  it('shows one h1, the details and the register link while upcoming', () => {
    const html = renderToStaticMarkup(<EventHeader event={event()} past={false} />)
    expect(html.match(/<h1/g)).toHaveLength(1)
    for (const text of ['Synthetic field', 'Synthetic parents', 'Saturday 14 November 2026'])
      expect(html).toContain(text)
    expect(html).toContain('href="/en/register"')
  })

  it('offers no register link once past, and says it has taken place', () => {
    const html = renderToStaticMarkup(<EventHeader event={event()} past />)
    expect(html).not.toContain('/en/register')
    expect(html).toContain('this event has taken place')
  })

  it('shows a cancelled event as cancelled, with no register link', () => {
    const html = renderToStaticMarkup(
      <EventHeader event={event({ eventStatus: 'cancelled' })} past={false} />,
    )
    expect(html).toContain('Cancelled')
    expect(html).not.toContain('/en/register')
  })
})

describe('the event cards (SCR-012)', () => {
  it('link each event with its date and venue, or say there are none', () => {
    const html = renderToStaticMarkup(
      <EventGrid
        events={[
          {
            id: 1,
            title: 'Synthetic sports day',
            href: '/en/news-and-stories/events/synthetic-sports-day',
            startsAt: '2026-11-14T03:30:00.000Z',
            endsAt: null,
            venue: 'Synthetic field',
            summary: 'Games.',
            eventStatus: 'scheduled',
            image: null,
          },
        ]}
      />,
    )
    expect(html).toContain('href="/en/news-and-stories/events/synthetic-sports-day"')
    expect(html).toContain('Synthetic field')
    expect(renderToStaticMarkup(<EventGrid events={[]} empty="No upcoming events." />)).toContain(
      'No upcoming events.',
    )
  })
})
