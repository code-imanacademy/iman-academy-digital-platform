// Author: M Azim Abdul Majeed | Assisted-by: Claude Code | Created: 2026-10-06T16:00Z | Version: 1
// Events for the public site (F-013, R-073, AC-017; A-055): their addresses, whether one is still
// upcoming, the upcoming and past lists of an event-list block, and an event's structured data.
// An event is upcoming until its end, decided when a list is read, so a past event leaves the
// upcoming list on its own and stays at its address. Every read uses the public's access, so only
// published events are listed (R-046).
import type { Payload } from 'payload'

import type { Event, Media } from '../../payload-types'
import { isSafeHref } from './href'
import { absoluteUrl } from './seo'

type Id = number | string

export const EVENTS_BASE = '/en/news-and-stories/events'
export const eventHref = (slug: string) => `${EVENTS_BASE}/${slug}`

export const EVENT_STATUSES = [
  { label: 'Scheduled', value: 'scheduled' },
  { label: 'Postponed', value: 'postponed' },
  { label: 'Cancelled', value: 'cancelled' },
] as const

export const REGISTRATION_STATES = [
  { label: 'No registration', value: 'none' },
  { label: 'Open', value: 'open' },
  { label: 'Closed', value: 'closed' },
  { label: 'Full', value: 'full' },
] as const

/** The end that decides whether an event is past: its end, or its start when it has none. Pure. */
export const eventEnd = (e: Pick<Event, 'startsAt' | 'endsAt'>) => e.endsAt || e.startsAt

/** Whether an event is still upcoming at the given moment (AC-017). Pure. */
export function isUpcoming(e: Pick<Event, 'startsAt' | 'endsAt'>, now: Date): boolean {
  return new Date(eventEnd(e)).getTime() >= now.getTime()
}

const colombo = (options: Intl.DateTimeFormatOptions) =>
  new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Colombo', ...options })

/** "Saturday 14 November 2026, 9:00 am", or a range on one or two days, in Sri Lanka's time. Pure. */
export function formatEventWhen(startsAt: string, endsAt?: string | null): string {
  const weekday = colombo({ weekday: 'long' })
  const date = colombo({ day: 'numeric', month: 'long', year: 'numeric' })
  const day = { format: (d: Date) => `${weekday.format(d)} ${date.format(d)}` }
  const time = colombo({ hour: 'numeric', minute: '2-digit', hour12: true })
  const start = new Date(startsAt)
  const startText = `${day.format(start)}, ${time.format(start)}`
  if (!endsAt) return startText
  const end = new Date(endsAt)
  return day.format(start) === day.format(end)
    ? `${startText} to ${time.format(end)}`
    : `${startText} to ${day.format(end)}, ${time.format(end)}`
}

/** The registration link a visitor may follow: only while registration is open, only a safe link. */
export function registrationLink(e: Pick<Event, 'registration' | 'eventStatus'>): string | null {
  const r = e.registration
  if (e.eventStatus === 'cancelled' || r?.state !== 'open' || !r.url) return null
  return isSafeHref(r.url) ? r.url : null
}

/** An event as a list shows it. */
export interface EventSummary {
  id: Id
  title: string
  href: string
  startsAt: string
  endsAt: string | null
  venue: string | null
  summary: string
  eventStatus: Event['eventStatus']
  image: Media | null
}

const toSummary = (e: Event): EventSummary => ({
  id: e.id,
  title: e.title,
  href: eventHref(e.slug),
  startsAt: e.startsAt,
  endsAt: e.endsAt ?? null,
  venue: e.venue ?? null,
  summary: e.summary,
  eventStatus: e.eventStatus,
  image: e.featuredImage && typeof e.featuredImage === 'object' ? e.featuredImage : null,
})

/** Published events of a site: upcoming soonest first, or past latest first. */
export async function listEvents(
  payload: Payload,
  input: { site: Id; when: 'upcoming' | 'past'; limit?: number; now?: Date },
): Promise<EventSummary[]> {
  const now = (input.now ?? new Date()).toISOString()
  const found = await payload.find({
    collection: 'events',
    where: {
      and: [
        { site: { equals: input.site } },
        // endsAt is always set: the collection fills it from the start when staff leave it empty.
        input.when === 'upcoming'
          ? { endsAt: { greater_than_equal: now } }
          : { endsAt: { less_than: now } },
      ],
    },
    sort: input.when === 'upcoming' ? ['startsAt', 'id'] : ['-startsAt', '-id'],
    limit: input.limit ?? 12,
    depth: 1,
    overrideAccess: false,
  })
  return found.docs.map(toSummary)
}

/** The published event of the site at its address, or null. Past events stay reachable. */
export async function findEvent(payload: Payload, site: Id, slug: string): Promise<Event | null> {
  const found = await payload.find({
    collection: 'events',
    where: { and: [{ site: { equals: site } }, { slug: { equals: slug } }] },
    limit: 1,
    depth: 1,
    overrideAccess: false,
  })
  return found.docs[0] ?? null
}

/** A page's blocks with each event-list block's events attached. */
export async function withEventLists<B extends { blockType: string }>(
  payload: Payload,
  site: Id,
  blocks: B[],
  now = new Date(),
): Promise<Array<B & { events?: EventSummary[] }>> {
  return Promise.all(
    blocks.map(async (block) => {
      if (block.blockType !== 'eventList') return block
      const list = block as unknown as { when?: 'upcoming' | 'past'; count?: number | null }
      const count = Math.min(Math.max(list.count ?? 6, 3), 24)
      return {
        ...block,
        events: await listEvents(payload, {
          site,
          when: list.when ?? 'upcoming',
          limit: count,
          now,
        }),
      }
    }),
  )
}

const SCHEMA_STATUS: Record<string, string> = {
  scheduled: 'https://schema.org/EventScheduled',
  postponed: 'https://schema.org/EventPostponed',
  cancelled: 'https://schema.org/EventCancelled',
}

/** schema.org Event of a published event (F-030). Pure. */
export function eventLd(origin: string, e: Event, image?: string | null) {
  const url = absoluteUrl(origin, eventHref(e.slug))
  return {
    '@context': 'https://schema.org',
    '@type': 'Event',
    '@id': `${url}#event`,
    url,
    name: e.title,
    description: e.summary,
    startDate: e.startsAt,
    ...(e.endsAt ? { endDate: e.endsAt } : {}),
    eventStatus: SCHEMA_STATUS[e.eventStatus] ?? SCHEMA_STATUS.scheduled,
    eventAttendanceMode: 'https://schema.org/OfflineEventAttendanceMode',
    ...(e.venue ? { location: { '@type': 'Place', name: e.venue } } : {}),
    ...(image ? { image: [new URL(image, origin).toString()] } : {}),
    organizer: { '@id': `${origin}/#organisation` },
  }
}
