// Author: M Azim Abdul Majeed | Assisted-by: Claude Code | Created: 2026-10-06T17:50Z | Version: 1
// The Academy components of the publications catalogue (F-017, R-077, AC-021; SCR-015, SCR-016):
// the cards of a publication-list block and the header of a publication's page with its authors,
// edition, ISBN and year. No purchase or download control in Milestone 1 (R-077). Design tokens
// only (AC-009); the title is the page's one h1, headings below start at h2 (R-068).
import type { PublicationSummary } from '../../modules/cms/publications'
import type { Publication } from '../../payload-types'
import { MediaImage, SIZES, visibleMedia } from './media'

export function PublicationGrid({
  publications,
  headingLevel = 3,
}: {
  publications: PublicationSummary[]
  headingLevel?: 2 | 3
}) {
  if (!publications.length) return <p className="text-muted-foreground">No publications yet.</p>
  const Heading = headingLevel === 2 ? 'h2' : 'h3'
  return (
    <ul className="grid grid-cols-2 gap-6 md:grid-cols-3 lg:grid-cols-4">
      {publications.map((p) => {
        const cover = visibleMedia(p.cover)
        return (
          <li key={p.id} className="flex">
            <article className="flex w-full flex-col overflow-hidden rounded-lg border border-border bg-background shadow-card">
              {/* The title says what the publication is, so the cover is decorative here. */}
              {cover && (
                <MediaImage
                  media={cover}
                  decorative
                  sizes={SIZES.card}
                  className="aspect-[3/4] w-full object-cover"
                />
              )}
              <div className="flex flex-col gap-1 p-5">
                <Heading className="text-h4 font-bold text-primary">
                  <a className="hover:underline" href={p.href}>
                    {p.title}
                  </a>
                </Heading>
                {p.authors && <p className="text-muted-foreground">{p.authors}</p>}
                {(p.edition || p.year) && (
                  <p className="text-small text-muted-foreground">
                    {[p.edition, p.year].filter(Boolean).join(', ')}
                  </p>
                )}
              </div>
            </article>
          </li>
        )
      })}
    </ul>
  )
}

export function PublicationHeader({ publication }: { publication: Publication }) {
  const cover = visibleMedia(publication.cover)
  const facts: Array<[string, string]> = [
    ...(publication.authors ? [['By', publication.authors] as [string, string]] : []),
    ...(publication.edition ? [['Edition', publication.edition] as [string, string]] : []),
    ...(publication.year ? [['Year', String(publication.year)] as [string, string]] : []),
    ...(publication.isbn ? [['ISBN', publication.isbn] as [string, string]] : []),
  ]
  return (
    <div className="bg-muted">
      <div className="mx-auto grid max-w-(--container-max) gap-8 px-[5vw] py-14 md:grid-cols-3">
        {cover && (
          <MediaImage
            media={cover}
            sizes={SIZES.card}
            className="h-auto w-full max-w-xs rounded-lg shadow-card"
          />
        )}
        <div className={cover ? 'md:col-span-2' : 'md:col-span-3'}>
          <h1 className="text-display font-extrabold text-primary">{publication.title}</h1>
          {publication.summary && (
            <p className="mt-4 max-w-3xl text-h4 text-muted-foreground">{publication.summary}</p>
          )}
          {facts.length > 0 && (
            <dl className="mt-6 grid max-w-xl grid-cols-[auto_1fr] gap-x-6 gap-y-2">
              {facts.map(([term, value]) => (
                <div key={term} className="contents">
                  <dt className="font-bold">{term}</dt>
                  <dd>{value}</dd>
                </div>
              ))}
            </dl>
          )}
        </div>
      </div>
    </div>
  )
}
