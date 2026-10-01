// Author: M Azim Abdul Majeed | Assisted-by: Claude Code | Created: 2026-09-28T05:25Z | Version: 2 (2026-10-01T07:45Z: the featured image, F-020)
// A story article (F-012, SCR-011, D-082): the published story of the request's site at this
// address, read with the public's access (R-046), with its body blocks, tags and related stories.
import type { Metadata } from 'next'
import { notFound } from 'next/navigation'

import { Blocks, type PageBlock } from '../../../../../../components/site/blocks'
import { Section, SiteFooter, SiteHeader } from '../../../../../../components/site/SiteChrome'
import { MediaImage, SIZES, visibleMedia } from '../../../../../../components/site/media'
import { StoryGrid, StoryHeader, StoryTags } from '../../../../../../components/site/stories'
import { findStory } from '../../../../../../modules/cms/stories'
import { publicContext } from '../../../../../../modules/cms/public-context'

export const dynamic = 'force-dynamic'

type Props = { params: Promise<{ slug: string }> }

async function load(params: Props['params']) {
  const { slug } = await params
  const context = await publicContext()
  const found = context.site ? await findStory(context.payload, context.site.id, slug) : null
  return { ...context, found }
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { found, suffix } = await load(params)
  if (!found) return { title: suffix }
  const { story } = found
  return {
    title: story.seo?.metaTitle || `${story.title} | ${suffix}`,
    description: story.seo?.metaDescription || story.summary,
  }
}

export default async function StoryPage({ params }: Props) {
  const { site, settings, found } = await load(params)
  if (!site || !found) notFound()
  const { story, category, tags, related } = found
  const featured = visibleMedia(story.featuredImage)
  return (
    <>
      <SiteHeader siteName={site.name} settings={settings} />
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
      <SiteFooter siteName={site.name} settings={settings} />
    </>
  )
}
