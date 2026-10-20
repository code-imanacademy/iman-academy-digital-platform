// Author: M Azim Abdul Majeed | Assisted-by: Claude Code | Created: 2026-09-28T05:25Z | Version: 3 (2026-10-03T11:45Z: canonical, social preview and structured data, F-030)
// A story article (F-012, SCR-011, D-082): the published story of the request's site at this
// address, read with the public's access (R-046), with its body blocks, tags and related stories.
import type { Metadata } from 'next'
import { notFound } from 'next/navigation'

import { Blocks, type PageBlock } from '../../../../../../components/site/blocks'
import { JsonLd } from '../../../../../../components/site/JsonLd'
import { Section, SiteFooter, SiteHeader } from '../../../../../../components/site/SiteChrome'
import { MediaImage, SIZES, mediaSrc, visibleMedia } from '../../../../../../components/site/media'
import { StoryGrid, StoryHeader, StoryTags } from '../../../../../../components/site/stories'
import {
  articleLd,
  breadcrumbLd,
  describe,
  pageMetadata,
  siteOrigin,
} from '../../../../../../modules/cms/seo'
import {
  STORIES_BASE,
  categoryHref,
  findStory,
  storyHref,
} from '../../../../../../modules/cms/stories'
import { publicContext } from '../../../../../../modules/cms/public-context'
import { getEnv } from '../../../../../../modules/system/env'

export const dynamic = 'force-dynamic'

type Props = { params: Promise<{ slug: string }> }

async function load(params: Props['params']) {
  const { slug } = await params
  const context = await publicContext()
  const found = context.site ? await findStory(context.payload, context.site.id, slug) : null
  return { ...context, found }
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { site, found, suffix } = await load(params)
  if (!found) return { title: suffix }
  const { story } = found
  const featured = visibleMedia(story.featuredImage)
  return pageMetadata({
    site,
    title: story.seo?.metaTitle || `${story.title} | ${suffix}`,
    description: describe(story.seo?.metaDescription, story.summary),
    path: storyHref(story.slug),
    type: 'article',
    image: featured
      ? {
          url: mediaSrc(featured),
          width: featured.width,
          height: featured.height,
          alt: featured.alt,
        }
      : null,
    publishedTime: story.date,
    modifiedTime: story.updatedAt,
  })
}

export default async function StoryPage({ params }: Props) {
  const { site, settings, operationsLink, search, found } = await load(params)
  if (!site || !found) notFound()
  const { story, category, tags, related } = found
  const featured = visibleMedia(story.featuredImage)
  const origin = siteOrigin(site, getEnv().SITE_URL_MAIN)
  return (
    <>
      <JsonLd
        data={[
          articleLd(origin, {
            path: storyHref(story.slug),
            headline: story.title,
            description: describe(story.summary),
            image: featured ? mediaSrc(featured) : null,
            datePublished: story.date,
            dateModified: story.updatedAt,
            authorName: story.authorName,
          }),
          breadcrumbLd(origin, [
            { name: site.name, path: '/' },
            { name: 'News and stories', path: STORIES_BASE },
            ...(category ? [{ name: category.name, path: categoryHref(category.slug) }] : []),
            { name: story.title, path: storyHref(story.slug) },
          ]),
        ]}
      />
      <SiteHeader siteName={site.name} settings={settings} search={search} />
      <main id="main">
        <article>
          <StoryHeader
            title={story.title}
            summary={story.summary}
            date={story.date}
            authorName={story.authorName}
            category={category}
          />
          {featured && (
            <Section>
              <MediaImage
                media={featured}
                sizes={SIZES.featured}
                className="mx-auto h-auto w-full max-w-4xl rounded-lg"
              />
            </Section>
          )}
          <Blocks blocks={(story.layout ?? []) as PageBlock[]} />
          <StoryTags tags={tags} />
        </article>
        {related.length > 0 && (
          <Section muted>
            <h2 className="mb-6 text-h2 font-bold text-primary">Related stories</h2>
            <StoryGrid stories={related} />
          </Section>
        )}
      </main>
      <SiteFooter siteName={site.name} settings={settings} operationsLink={operationsLink} />
    </>
  )
}
