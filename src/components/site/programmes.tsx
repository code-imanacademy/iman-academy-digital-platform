// Author: M Azim Abdul Majeed | Assisted-by: Claude Code | Created: 2026-10-06T08:20Z | Version: 1
// The Academy components of programmes (F-011, R-071, AC-015; SCR-004): the facts under a
// programme page's heading (range, curriculum summary, outcomes, call to action) and the programme
// cards of the programme-list block. Design tokens only (AC-009); headings start at h2 (R-068).
// They render what they are given and read nothing themselves.
import { ArrowRight } from 'lucide-react'

import { isSafeHref } from '../../modules/cms/href'
import { programmeRange, type ProgrammeSummary } from '../../modules/cms/programmes'
import type { Page } from '../../payload-types'
import { MediaImage, SIZES, visibleMedia } from './media'
import { Section } from './SiteChrome'

export function ProgrammeFacts({ facts }: { facts: Page['programme'] }) {
  if (!facts) return null
  const range = programmeRange(facts)
  const outcomes = (facts.outcomes ?? []).filter((o) => o.text?.trim())
  const cta = facts.callToAction
  return (
    <Section muted>
      <div className="grid gap-8 md:grid-cols-3">
        <div className="flex flex-col gap-4">
          {range && (
            <dl>
              <dt className="text-small font-bold uppercase tracking-wide text-muted-foreground">
                Ages and years
              </dt>
              <dd className="text-h3 font-bold text-primary">{range}</dd>
            </dl>
          )}
          {cta?.label && cta.href && (
            <a
              href={isSafeHref(cta.href) ? cta.href : '#'}
              className="inline-flex items-center gap-2 self-start rounded-full bg-accent px-6 py-3 text-button font-bold text-accent-foreground hover:bg-surface-dark"
            >
              {cta.label}
              <ArrowRight aria-hidden="true" size={18} />
            </a>
          )}
        </div>
        <div className="md:col-span-2">
          {facts.curriculum && (
            <>
              <h2 className="mb-2 text-h3 font-bold text-primary">Curriculum</h2>
              <p className="max-w-3xl whitespace-pre-line">{facts.curriculum}</p>
            </>
          )}
          {outcomes.length > 0 && (
            <>
              <h2 className="mb-2 mt-6 text-h3 font-bold text-primary">Outcomes</h2>
              <ul className="list-disc pl-6">
                {outcomes.map((o, i) => (
                  <li key={o.id ?? i}>{o.text}</li>
                ))}
              </ul>
            </>
          )}
        </div>
      </div>
    </Section>
  )
}

export function ProgrammeGrid({
  programmes,
  headingLevel = 3,
}: {
  programmes: ProgrammeSummary[]
  headingLevel?: 2 | 3
}) {
  if (!programmes.length) return <p className="text-muted-foreground">No programmes yet.</p>
  const Heading = headingLevel === 2 ? 'h2' : 'h3'
  return (
    <ul className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-4">
      {programmes.map((p) => {
        const image = visibleMedia(p.image)
        return (
          <li key={p.id} className="flex">
            <article className="flex w-full flex-col overflow-hidden rounded-lg border border-border bg-background shadow-card">
              {/* The title says what the programme is, so the card's image is decorative. */}
              {image && (
                <MediaImage
                  media={image}
                  decorative
                  sizes={SIZES.card}
                  className="aspect-video w-full object-cover"
                />
              )}
              <div className="flex flex-col gap-2 p-6">
                {p.range && <p className="text-small text-muted-foreground">{p.range}</p>}
                <Heading className="text-h4 font-bold text-primary">
                  <a className="hover:underline" href={p.href}>
                    {p.title}
                  </a>
                </Heading>
                {p.curriculum && (
                  <p className="line-clamp-4 text-muted-foreground">{p.curriculum}</p>
                )}
              </div>
            </article>
          </li>
        )
      })}
    </ul>
  )
}
