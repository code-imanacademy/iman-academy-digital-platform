// Author: M Azim Abdul Majeed | Assisted-by: Claude Code | Created: 2026-10-15T09:20Z | Version: 1
// The Academy component of testimonials (F-015, R-075; SCR-014): each quote with the name it is
// shown under and, when ready, its image. Design tokens only (AC-009); it adds no heading, so the
// page's outline stays the page's (R-068). It renders only what it is given: the testimonials a
// page passes in are those the public may read (src/modules/cms/testimonials.ts).
import type { TestimonialSummary } from '../../modules/cms/testimonials'
import { MediaImage, SIZES, visibleMedia } from './media'

export function TestimonialList({ testimonials }: { testimonials: TestimonialSummary[] }) {
  if (!testimonials.length) return <p className="text-muted-foreground">No testimonials yet.</p>
  return (
    <ul className="grid grid-cols-1 gap-6 md:grid-cols-2">
      {testimonials.map((t) => {
        const image = visibleMedia(t.image)
        return (
          <li key={t.id} className="flex">
            <figure className="flex w-full flex-col gap-4 rounded-lg border border-border bg-background p-6 shadow-card">
              <blockquote className="whitespace-pre-line text-body text-foreground">
                “{t.quote}”
              </blockquote>
              <figcaption className="mt-auto flex items-center gap-3">
                {/* The caption names who said it, so the image is decorative. */}
                {image && (
                  <MediaImage
                    media={image}
                    decorative
                    sizes={SIZES.card}
                    className="size-12 rounded-full object-cover"
                  />
                )}
                <span className="text-small font-semibold text-secondary">{t.contributorName}</span>
              </figcaption>
            </figure>
          </li>
        )
      })}
    </ul>
  )
}
