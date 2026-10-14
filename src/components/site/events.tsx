// Author: M Azim Abdul Majeed | Assisted-by: Claude Code | Created: 2026-10-06T16:20Z | Version: 1
// The Academy components of events (F-013, R-073; SCR-012, SCR-013): the event card and grid of the
// event-list block, and the header of an event's page with its date and time in Sri Lanka's time,
// venue, audience, status and registration. Design tokens only (AC-009); the title is the page's one
// h1 and headings below start at h2 (R-068). They render what they are given and read nothing.
import { ArrowRight } from 'lucide-react'

import { formatEventWhen, registrationLink, type EventSummary } from '../../modules/cms/events'
import type { Event } from '../../payload-types'
import { MediaImage, SIZES, visibleMedia } from './media'

const STATUS_TEXT: Record<string, string> = { postponed: 'Postponed', cancelled: 'Cancelled' }

function StatusBadge({ status }: { status: Event['eventStatus'] }) {
  const text = STATUS_TEXT[status]
  if (!text) return null
  return (
    <span className="inline-block rounded-full bg-accent px-3 py-1 text-small font-bold text-accent-foreground">
      {text}
    </span>
  )
}

export function EventCard({
  event,
  headingLevel = 3,
}: {
  event: EventSummary
  headingLevel?: 2 | 3
}) {
  const Heading = headingLevel === 2 ? 'h2' : 'h3'
  const image = visibleMedia(event.image)
  return (
    <article className="flex w-full flex-col overflow-hidden rounded-lg border border-border bg-background shadow-card">
      {/* The title says what the event is, so the card's image is decorative. */}
      {image && (
        <MediaImage
          media={image}
          decorative
          sizes={SIZES.card}
          className="aspect-video w-full object-cover"
        />
      )}
      <div className="flex flex-col gap-2 p-6">
        <p className="text-small text-muted-foreground">
          <time dateTime={event.startsAt}>{formatEventWhen(event.startsAt, event.endsAt)}</time>
          {event.venue && <>, {event.venue}</>}
        </p>
        <StatusBadge status={event.eventStatus} />
        <Heading className="text-h4 font-bold text-primary">
          <a className="hover:underline" href={event.href}>
            {event.title}
          </a>
        </Heading>
        <p className="text-muted-foreground">{event.summary}</p>
      </div>
    </article>
  )
}

export function EventGrid({
  events,
  headingLevel = 3,
  empty = 'No events to show.',
}: {
  events: EventSummary[]
  headingLevel?: 2 | 3
  empty?: string
}) {
  if (!events.length) return <p className="text-muted-foreground">{empty}</p>
  return (
    <ul className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
      {events.map((event) => (
        <li key={event.id} className="flex">
          <EventCard event={event} headingLevel={headingLevel} />
        </li>
      ))}
    </ul>
  )
}

export function EventHeader({ event, past }: { event: Event; past: boolean }) {
  const link = past ? null : registrationLink(event)
  const state = event.registration?.state
  return (
    <div className="bg-muted">
      <div className="mx-auto flex max-w-(--container-max) flex-col gap-4 px-[5vw] py-14">
        <h1 className="max-w-4xl text-display font-extrabold text-primary">{event.title}</h1>
        <StatusBadge status={event.eventStatus} />
        <p className="max-w-3xl text-h4 text-muted-foreground">{event.summary}</p>
        <dl className="grid max-w-3xl gap-3 sm:grid-cols-2">
          <div>
            <dt className="text-small font-bold uppercase tracking-wide text-muted-foreground">
              When
            </dt>
            <dd>
              <time dateTime={event.startsAt}>{formatEventWhen(event.startsAt, event.endsAt)}</time>
              {past && <> (this event has taken place)</>}
            </dd>
          </div>
          {event.venue && (
            <div>
              <dt className="text-small font-bold uppercase tracking-wide text-muted-foreground">
                Where
              </dt>
              <dd>{event.venue}</dd>
            </div>
          )}
          {event.audience && (
            <div>
              <dt className="text-small font-bold uppercase tracking-wide text-muted-foreground">
                For
              </dt>
              <dd>{event.audience}</dd>
            </div>
          )}
          {!past &&
            event.eventStatus !== 'cancelled' &&
            (state === 'closed' || state === 'full') && (
              <div>
                <dt className="text-small font-bold uppercase tracking-wide text-muted-foreground">
                  Registration
                </dt>
                <dd>{state === 'full' ? 'Full' : 'Closed'}</dd>
              </div>
            )}
        </dl>
        {link && (
          <a
            href={link}
            className="inline-flex items-center gap-2 self-start rounded-full bg-accent px-6 py-3 text-button font-bold text-accent-foreground hover:bg-surface-dark"
          >
            Register
            <ArrowRight aria-hidden="true" size={18} />
          </a>
        )}
      </div>
    </div>
  )
}

export function EventImage({ image }: { image: unknown }) {
  const media = visibleMedia(image)
  if (!media) return null
  return (
    <MediaImage
      media={media}
      sizes={SIZES.featured}
      className="mx-auto h-auto w-full max-w-4xl rounded-lg"
    />
  )
}
