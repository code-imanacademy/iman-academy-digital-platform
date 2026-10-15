// Author: M Azim Abdul Majeed | Assisted-by: Claude Code | Created: 2026-09-24T15:25Z | Version: 7 (2026-10-15: the testimonial list block, F-015)
// The Academy components that render page blocks (F-008, F-010). They use design tokens only
// (AC-009). Headings inside blocks start at h2, because the hero heading is the page's one h1
// (R-068, AC-010). Rich text is rendered from its structured form, never as HTML (R-070).
import { RichText } from '@payloadcms/richtext-lexical/react'
import type { SerializedEditorState } from '@payloadcms/richtext-lexical/lexical'
import { ArrowRight } from 'lucide-react'

import { isSafeHref, sanitizeRichText } from '../../modules/cms/blocks'
import { renderToken } from '../../modules/cms/form-guard'
import type { FormFieldDefinition } from '../../modules/cms/forms'
import type { DocumentSummary } from '../../modules/cms/documents'
import type { EventSummary } from '../../modules/cms/events'
import type { PublicationSummary } from '../../modules/cms/publications'
import type { PersonSummary } from '../../modules/cms/people'
import type { ProgrammeSummary } from '../../modules/cms/programmes'
import type { StorySummary } from '../../modules/cms/stories'
import type { TestimonialSummary } from '../../modules/cms/testimonials'
import { getEnv } from '../../modules/system/env'
import { EnquiryForm } from './EnquiryForm'
import { MediaImage, SIZES, visibleMedia } from './media'
import { DocumentList } from './documents'
import { EventGrid } from './events'
import { PublicationGrid } from './publications'
import { PeopleGrid } from './people'
import { ProgrammeGrid } from './programmes'
import { Section } from './SiteChrome'
import { StoryGrid } from './stories'
import { TestimonialList } from './testimonials'

export type PageBlock =
  | { blockType: 'richText'; id?: string | null; content: unknown }
  | {
      blockType: 'callToAction'
      id?: string | null
      heading: string
      text?: string | null
      label: string
      href: string
    }
  | { blockType: 'quote'; id?: string | null; quote: string; attribution?: string | null }
  | {
      blockType: 'arabicText'
      id?: string | null
      text: string
      kind?: 'arabic' | 'quran' | null
      translation?: string | null
      reference?: string | null
    }
  | { blockType: 'image'; id?: string | null; image: unknown; caption?: string | null }
  | { blockType: 'gallery'; id?: string | null; heading?: string | null; images?: unknown[] | null }
  | {
      blockType: 'statistics'
      id?: string | null
      heading?: string | null
      items: Array<{ id?: string | null; value: string; label: string }>
    }
  | {
      blockType: 'storyList'
      id?: string | null
      heading?: string | null
      // Attached by the page before rendering (withStoryLists); the block reads nothing itself.
      stories?: StorySummary[]
    }
  | {
      blockType: 'programmeList'
      id?: string | null
      heading?: string | null
      // Attached by the page before rendering (withProgrammeLists).
      programmes?: ProgrammeSummary[]
    }
  | {
      blockType: 'peopleList'
      id?: string | null
      heading?: string | null
      // Attached by the page before rendering (withPeopleLists): shown profiles only (AC-018).
      people?: PersonSummary[]
    }
  | {
      blockType: 'testimonialList'
      id?: string | null
      heading?: string | null
      limit?: number | null
      // Attached by the page before rendering (withTestimonialLists): consent recorded only (AC-019).
      testimonials?: TestimonialSummary[]
    }
  | {
      blockType: 'documentList'
      id?: string | null
      heading?: string | null
      // Attached by the page before rendering (withDocumentLists).
      documents?: DocumentSummary[]
    }
  | {
      blockType: 'eventList'
      id?: string | null
      heading?: string | null
      when?: 'upcoming' | 'past'
      // Attached by the page before rendering (withEventLists).
      events?: EventSummary[]
    }
  | {
      blockType: 'publicationList'
      id?: string | null
      heading?: string | null
      // Attached by the page before rendering (withPublicationLists).
      publications?: PublicationSummary[]
    }
  | { blockType: 'form'; id?: string | null; form: unknown }

export function Hero({ heading, intro }: { heading: string; intro?: string | null }) {
  return (
    <div className="bg-muted">
      <div className="mx-auto max-w-(--container-max) px-[5vw] py-14">
        <h1 className="max-w-4xl text-display font-extrabold text-primary">{heading}</h1>
        {intro && <p className="mt-4 max-w-3xl text-h4 text-muted-foreground">{intro}</p>}
      </div>
    </div>
  )
}

function CallToAction({
  heading,
  text,
  label,
  href,
}: Extract<PageBlock, { blockType: 'callToAction' }>) {
  return (
    <Section>
      <div className="flex flex-col gap-4 rounded-lg bg-secondary p-8 text-secondary-foreground shadow-card md:flex-row md:items-center md:justify-between">
        <div>
          <h2 className="text-h2 font-bold">{heading}</h2>
          {text && <p className="mt-2 max-w-2xl">{text}</p>}
        </div>
        <a
          href={isSafeHref(href) ? href : '#'}
          className="inline-flex items-center gap-2 self-start rounded-full bg-background px-6 py-3 text-button font-bold text-primary md:self-auto"
        >
          {label}
          <ArrowRight aria-hidden="true" size={18} />
        </a>
      </div>
    </Section>
  )
}

function Quote({ quote, attribution }: Extract<PageBlock, { blockType: 'quote' }>) {
  return (
    <Section muted>
      <figure className="mx-auto max-w-3xl">
        <blockquote className="text-h3 font-semibold text-primary">“{quote}”</blockquote>
        {attribution && (
          <figcaption className="mt-3 text-muted-foreground">{attribution}</figcaption>
        )}
      </figure>
    </Section>
  )
}

/** Arabic marked as Arabic and right to left; what follows in English is marked English (AC-023). */
export function ArabicText({
  text,
  kind,
  translation,
  reference,
}: Extract<PageBlock, { blockType: 'arabicText' }>) {
  // Qur'anic text is quoted; ordinary Arabic is a paragraph, so screen readers do not announce a
  // quotation that is not one (review of 2026-10-06).
  const quran = kind === 'quran'
  const Text = quran ? 'blockquote' : 'p'
  return (
    <Section>
      <figure className="mx-auto max-w-3xl">
        <Text
          lang="ar"
          dir="rtl"
          className={`${quran ? 'font-quran' : 'font-arabic'} whitespace-pre-line text-h3 leading-loose text-primary`}
        >
          {text}
        </Text>
        {(translation || reference) && (
          <figcaption lang="en" dir="ltr" className="mt-3 text-muted-foreground">
            {translation && <p className="whitespace-pre-line">{translation}</p>}
            {reference && <p className="mt-1 text-small font-semibold">{reference}</p>}
          </figcaption>
        )}
      </figure>
    </Section>
  )
}

function Statistics({ heading, items }: Extract<PageBlock, { blockType: 'statistics' }>) {
  return (
    <Section>
      {heading && <h2 className="mb-6 text-h2 font-bold text-primary">{heading}</h2>}
      <dl className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {items.map((item, i) => (
          <div key={item.id ?? i} className="rounded-lg border border-border p-6">
            <dd className="text-display font-extrabold text-secondary">{item.value}</dd>
            <dt className="mt-1 text-muted-foreground">{item.label}</dt>
          </div>
        ))}
      </dl>
    </Section>
  )
}

function ImageFigure({ image, caption }: Extract<PageBlock, { blockType: 'image' }>) {
  const media = visibleMedia(image)
  if (!media) return null
  return (
    <Section>
      <figure className="mx-auto max-w-3xl">
        <MediaImage media={media} className="h-auto w-full rounded-lg" />
        {caption && (
          <figcaption className="mt-2 text-small text-muted-foreground">{caption}</figcaption>
        )}
      </figure>
    </Section>
  )
}

function Gallery({ heading, images }: Extract<PageBlock, { blockType: 'gallery' }>) {
  const shown = (images ?? []).map(visibleMedia).filter((m) => m !== null)
  if (!shown.length) return null
  return (
    <Section>
      {heading && <h2 className="mb-6 text-h2 font-bold text-primary">{heading}</h2>}
      <ul className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4">
        {shown.map((media) => (
          <li key={media.id}>
            <MediaImage
              media={media}
              sizes={SIZES.gallery}
              className="aspect-square w-full rounded-lg object-cover"
            />
          </li>
        ))}
      </ul>
    </Section>
  )
}

interface FormDoc {
  id: number
  title: string
  status?: string | null
  intro?: string | null
  formFields?: FormFieldDefinition[] | null
  privacyNotice: string
}

/**
 * The form a block places, when the public may see it: read with the public's access, a closed
 * form is not populated, so it is left out (D-092). The token marks when the form was shown.
 */
function FormSection({ form }: { form: unknown }) {
  if (!form || typeof form !== 'object') return null
  const doc = form as FormDoc
  if (doc.status !== 'open' || !doc.formFields?.length) return null
  return (
    <Section>
      <EnquiryForm
        form={{
          id: doc.id,
          title: doc.title,
          intro: doc.intro,
          privacyNotice: doc.privacyNotice,
          fields: doc.formFields.map(({ name, label, type, required, maxLength }) => ({
            name,
            label,
            type,
            required,
            maxLength,
          })),
          token: renderToken(getEnv().PAYLOAD_SECRET, doc.id),
        }}
      />
    </Section>
  )
}

export function Blocks({ blocks }: { blocks: PageBlock[] }) {
  return (
    <>
      {blocks.map((block, i) => {
        const key = block.id ?? `${block.blockType}-${i}`
        switch (block.blockType) {
          case 'richText':
            return (
              <Section key={key}>
                <RichText
                  data={sanitizeRichText(block.content) as SerializedEditorState}
                  className="academy-prose max-w-3xl"
                />
              </Section>
            )
          case 'callToAction':
            return <CallToAction key={key} {...block} />
          case 'quote':
            return <Quote key={key} {...block} />
          case 'arabicText':
            return <ArabicText key={key} {...block} />
          case 'image':
            return <ImageFigure key={key} {...block} />
          case 'gallery':
            return <Gallery key={key} {...block} />
          case 'statistics':
            return <Statistics key={key} {...block} />
          case 'storyList':
            return (
              <Section key={key}>
                {block.heading && (
                  <h2 className="mb-6 text-h2 font-bold text-primary">{block.heading}</h2>
                )}
                <StoryGrid stories={block.stories ?? []} headingLevel={block.heading ? 3 : 2} />
              </Section>
            )
          case 'programmeList':
            return (
              <Section key={key}>
                {block.heading && (
                  <h2 className="mb-6 text-h2 font-bold text-primary">{block.heading}</h2>
                )}
                <ProgrammeGrid
                  programmes={block.programmes ?? []}
                  headingLevel={block.heading ? 3 : 2}
                />
              </Section>
            )
          case 'peopleList':
            return (
              <Section key={key}>
                {block.heading && (
                  <h2 className="mb-6 text-h2 font-bold text-primary">{block.heading}</h2>
                )}
                <PeopleGrid people={block.people ?? []} headingLevel={block.heading ? 3 : 2} />
              </Section>
            )
          case 'testimonialList':
            return (
              <Section key={key}>
                {block.heading && (
                  <h2 className="mb-6 text-h2 font-bold text-primary">{block.heading}</h2>
                )}
                <TestimonialList testimonials={block.testimonials ?? []} />
              </Section>
            )
          case 'documentList':
            return (
              <Section key={key}>
                {block.heading && (
                  <h2 className="mb-6 text-h2 font-bold text-primary">{block.heading}</h2>
                )}
                <DocumentList
                  documents={block.documents ?? []}
                  headingLevel={block.heading ? 3 : 2}
                />
              </Section>
            )
          case 'eventList':
            return (
              <Section key={key}>
                {block.heading && (
                  <h2 className="mb-6 text-h2 font-bold text-primary">{block.heading}</h2>
                )}
                <EventGrid
                  events={block.events ?? []}
                  headingLevel={block.heading ? 3 : 2}
                  empty={block.when === 'past' ? 'No past events.' : 'No upcoming events.'}
                />
              </Section>
            )
          case 'publicationList':
            return (
              <Section key={key}>
                {block.heading && (
                  <h2 className="mb-6 text-h2 font-bold text-primary">{block.heading}</h2>
                )}
                <PublicationGrid
                  publications={block.publications ?? []}
                  headingLevel={block.heading ? 3 : 2}
                />
              </Section>
            )
          case 'form':
            return <FormSection key={key} form={block.form} />
          default:
            return null
        }
      })}
    </>
  )
}
