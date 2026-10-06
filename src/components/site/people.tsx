// Author: M Azim Abdul Majeed | Assisted-by: Claude Code | Created: 2026-10-06T09:50Z | Version: 1
// The Academy component of people profiles (F-014, R-074; SCR-019): the cards of a people-list
// block, each with the person's image, name, role, department and biography. Design tokens only
// (AC-009); headings start at h2 (R-068). It renders only what it is given: the profiles a page
// passes in are those the public may read (src/modules/cms/people.ts).
import type { PersonSummary } from '../../modules/cms/people'
import { MediaImage, SIZES, visibleMedia } from './media'

export function PeopleGrid({
  people,
  headingLevel = 3,
}: {
  people: PersonSummary[]
  headingLevel?: 2 | 3
}) {
  if (!people.length) return <p className="text-muted-foreground">No profiles yet.</p>
  const Heading = headingLevel === 2 ? 'h2' : 'h3'
  return (
    <ul className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
      {people.map((person) => {
        const image = visibleMedia(person.image)
        const about = [person.role, person.department].filter(Boolean).join(', ')
        return (
          <li key={person.id} className="flex">
            <article className="flex w-full flex-col overflow-hidden rounded-lg border border-border bg-background shadow-card">
              {/* The name says who it is, so the portrait is decorative. */}
              {image && (
                <MediaImage
                  media={image}
                  decorative
                  sizes={SIZES.card}
                  className="aspect-square w-full object-cover"
                />
              )}
              <div className="flex flex-col gap-2 p-6">
                <Heading className="text-h4 font-bold text-primary">{person.name}</Heading>
                {about && <p className="text-small font-semibold text-secondary">{about}</p>}
                {person.biography && (
                  <p className="whitespace-pre-line text-muted-foreground">{person.biography}</p>
                )}
              </div>
            </article>
          </li>
        )
      })}
    </ul>
  )
}
