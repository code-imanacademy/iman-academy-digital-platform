// Author: M Azim Abdul Majeed | Assisted-by: Claude Code | Created: 2026-09-28T05:10Z | Version: 2 (2026-10-01T07:45Z: the featured image, F-020)
// The Academy components of news and stories (F-012, D-082; SCR-009, SCR-010, SCR-011): the story
// card and grid used by listings and the story-list block, page links for long listings, and the
// article. Design tokens only (AC-009); the title is the page's one h1 and headings below start at
// h2 (R-068). They render what they are given and read nothing themselves.
import { ArrowLeft, ArrowRight } from 'lucide-react'

import {
  STORIES_BASE,
  categoryHref,
  formatStoryDate,
  storyHref,
  tagHref,
  type StorySummary,
} from '../../modules/cms/stories'
import { MediaImage, SIZES, visibleMedia } from './media'

export function StoryCard({
  story,
  headingLevel = 3,
}: {
  story: StorySummary
  headingLevel?: 2 | 3
}) {
  const Heading = headingLevel === 2 ? 'h2' : 'h3'
  const image = visibleMedia(story.image)
  return (
    <article className="flex w-full flex-col overflow-hidden rounded-lg border border-border bg-background shadow-card">
      {/* The title says what the story is, so the card's image is decorative. */}
      {image && (
        <MediaImage
          media={image}
          decorative
          sizes={SIZES.card}
          className="aspect-video w-full object-cover"
        />
      )}
      <div className="flex flex-col gap-2 p-6">
        <p className="flex flex-wrap items-center gap-x-3 text-small text-muted-foreground">
          <time dateTime={story.date}>{formatStoryDate(story.date)}</time>
          {story.category && (
            <a
              className="font-semibold text-secondary underline"
              href={categoryHref(story.category.slug)}
            >
              {story.category.name}
            </a>
          )}
        </p>
        <Heading className="text-h4 font-bold text-primary">
          <a className="hover:underline" href={storyHref(story.slug)}>
            {story.title}
          </a>
        </Heading>
        <p className="text-muted-foreground">{story.summary}</p>
      </div>
    </article>
  )
}

export function StoryGrid({
  stories,
  headingLevel = 3,
  empty = 'No stories yet.',
}: {
  stories: StorySummary[]
  headingLevel?: 2 | 3
  empty?: string
}) {
  if (!stories.length) return <p className="text-muted-foreground">{empty}</p>
  return (
    <ul className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
      {stories.map((story) => (
        <li key={story.id} className="flex">
          <StoryCard story={story} headingLevel={headingLevel} />
        </li>
      ))}
    </ul>
  )
}

/** Previous and next links for a listing of several pages; nothing for one page. */
export function Pagination({
  base,
  page,
  totalPages,
}: {
  base: string
  page: number
  totalPages: number
}) {
  if (totalPages <= 1) return null
  const href = (n: number) => (n === 1 ? base : `${base}?page=${n}`)
  return (
    <nav aria-label="Pages" className="mt-8 flex items-center justify-between gap-4">
      {page > 1 ? (
        <a
          className="inline-flex items-center gap-2 text-secondary underline"
          href={href(page - 1)}
        >
          <ArrowLeft aria-hidden="true" size={18} />
          Newer stories
        </a>
      ) : (
        <span />
      )}
      <span className="text-muted-foreground">
        Page {page} of {totalPages}
      </span>
      {page < totalPages ? (
        <a
          className="inline-flex items-center gap-2 text-secondary underline"
          href={href(page + 1)}
        >
          Older stories
          <ArrowRight aria-hidden="true" size={18} />
        </a>
      ) : (
        <span />
      )}
    </nav>
  )
}

/** The heading block of an article: title, summary, and the date, category and author line. */
export function StoryHeader({
  title,
  summary,
  date,
  authorName,
  category,
}: {
  title: string
  summary: string
  date: string
  authorName?: string | null
  category: { name: string; slug: string } | null
}) {
  return (
    <div className="bg-muted">
      <div className="mx-auto max-w-(--container-max) px-[5vw] py-14">
        <nav aria-label="Breadcrumb" className="mb-4 text-small">
          <a className="text-secondary underline" href={STORIES_BASE}>
            News and stories
          </a>
          {category && (
            <>
              <span aria-hidden="true"> / </span>
              <a className="text-secondary underline" href={categoryHref(category.slug)}>
                {category.name}
              </a>
            </>
          )}
        </nav>
        <h1 className="max-w-4xl text-display font-extrabold text-primary">{title}</h1>
        <p className="mt-4 max-w-3xl text-h4 text-muted-foreground">{summary}</p>
        <p className="mt-4 flex flex-wrap gap-x-4 text-muted-foreground">
          <time dateTime={date}>{formatStoryDate(date)}</time>
          {authorName && <span>By {authorName}</span>}
        </p>
      </div>
    </div>
  )
}

export function StoryTags({ tags }: { tags: Array<{ id: number; name: string; slug: string }> }) {
  if (!tags.length) return null
  return (
    <div className="mx-auto max-w-(--container-max) px-[5vw] pb-6">
      <h2 className="sr-only">Tags</h2>
      <ul className="flex flex-wrap gap-2">
        {tags.map((tag) => (
          <li key={tag.id}>
            <a
              className="inline-block rounded-full border border-border px-3 py-1 text-small text-primary hover:bg-muted"
              href={tagHref(tag.slug)}
            >
              {tag.name}
            </a>
          </li>
        ))}
      </ul>
    </div>
  )
}
