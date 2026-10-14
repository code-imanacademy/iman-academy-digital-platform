// Author: M Azim Abdul Majeed | Assisted-by: Claude Code | Created: 2026-09-28T06:05Z | Version: 1
// Checks of the news and stories components (F-012, D-082; SCR-009, SCR-010, SCR-011): their
// addresses, the date in Sri Lanka's time zone, page numbers from a query, one h1 on an article
// (R-068, AC-010), headings that follow the page's outline, and page links only when needed.
import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'

import {
  categoryHref,
  formatStoryDate,
  pageNumber,
  storyHref,
  tagHref,
  type StorySummary,
} from '../../modules/cms/stories'
import { Blocks } from './blocks'
import { Pagination, StoryGrid, StoryHeader, StoryTags } from './stories'

const story = (id: number, extra: Partial<StorySummary> = {}): StorySummary => ({
  id,
  title: `Story ${id}`,
  slug: `story-${id}`,
  date: '2026-09-27T20:00:00.000Z',
  summary: 'A short summary.',
  category: {
    id: 1,
    name: 'Achievements',
    slug: 'achievements',
    site: 1,
    updatedAt: '',
    createdAt: '',
  },
  ...extra,
})

const count = (html: string, tag: string) =>
  (html.match(new RegExp(`<${tag}[ >]`, 'g')) ?? []).length

describe('addresses and values (D-082)', () => {
  it('stories, categories and tags live under /en/news-and-stories', () => {
    expect(storyHref('sports-day')).toBe('/en/news-and-stories/stories/sports-day')
    expect(categoryHref('news')).toBe('/en/news-and-stories/category/news')
    expect(tagHref('igcse')).toBe('/en/news-and-stories/tag/igcse')
  })

  it("the date is shown in Sri Lanka's time zone", () => {
    // 20:00 UTC on 27 September is 01:30 on 28 September in Colombo.
    expect(formatStoryDate('2026-09-27T20:00:00.000Z')).toBe('28 September 2026')
  })

  it('a page number is a whole number of 1 or more, otherwise 1', () => {
    expect(pageNumber('3')).toBe(3)
    expect(pageNumber(['2', '5'])).toBe(2)
    for (const bad of [undefined, '', '0', '-1', '1.5', 'abc', '1e3x'])
      expect(pageNumber(bad)).toBe(1)
  })
})

describe('the story components (SCR-009, SCR-010, SCR-011)', () => {
  it('a card links the story and its category, with a machine-readable date', () => {
    const html = renderToStaticMarkup(<StoryGrid stories={[story(7)]} />)
    expect(html).toContain('href="/en/news-and-stories/stories/story-7"')
    expect(html).toContain('href="/en/news-and-stories/category/achievements"')
    expect(html).toContain('dateTime="2026-09-27T20:00:00.000Z"')
    expect(count(html, 'h3')).toBe(1)
  })

  it('an empty listing says so instead of rendering an empty list', () => {
    const html = renderToStaticMarkup(<StoryGrid stories={[]} empty="No stories here yet." />)
    expect(html).toContain('No stories here yet.')
    expect(count(html, 'ul')).toBe(0)
  })

  it('the article header holds the one h1, with the breadcrumb, date and author', () => {
    const html = renderToStaticMarkup(
      <StoryHeader
        title="Sports day"
        summary="The whole school on the field."
        date="2026-03-01T00:00:00.000Z"
        authorName="A Teacher"
        category={{ name: 'Achievements', slug: 'achievements' }}
      />,
    )
    expect(count(html, 'h1')).toBe(1)
    expect(html).toContain('href="/en/news-and-stories"')
    expect(html).toContain('By A Teacher')
  })

  it('a story list block without a heading makes its titles h2, with one they are h3', () => {
    const plain = renderToStaticMarkup(
      <Blocks blocks={[{ blockType: 'storyList', stories: [story(1), story(2)] }]} />,
    )
    expect(count(plain, 'h2')).toBe(2)
    const headed = renderToStaticMarkup(
      <Blocks blocks={[{ blockType: 'storyList', heading: 'Latest', stories: [story(1)] }]} />,
    )
    expect(count(headed, 'h2')).toBe(1)
    expect(count(headed, 'h3')).toBe(1)
  })

  it('page links appear only for a listing of more than one page', () => {
    const base = '/en/news-and-stories/category/news'
    expect(renderToStaticMarkup(<Pagination base={base} page={1} totalPages={1} />)).toBe('')
    const first = renderToStaticMarkup(<Pagination base={base} page={1} totalPages={3} />)
    expect(first).toContain(`href="${base}?page=2"`)
    expect(first).not.toContain('Newer stories')
    const second = renderToStaticMarkup(<Pagination base={base} page={2} totalPages={3} />)
    // Page 1 is the listing's own address, never ?page=1.
    expect(second).toContain(`href="${base}"`)
    expect(second).toContain(`href="${base}?page=3"`)
  })

  it('tags link their listings, and nothing renders without tags', () => {
    expect(renderToStaticMarkup(<StoryTags tags={[]} />)).toBe('')
    const html = renderToStaticMarkup(
      <StoryTags tags={[{ id: 1, name: 'IGCSE', slug: 'igcse' }]} />,
    )
    expect(html).toContain('href="/en/news-and-stories/tag/igcse"')
  })
})
