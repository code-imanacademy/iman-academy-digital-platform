// Author: M Azim Abdul Majeed | Assisted-by: Claude Code | Created: 2026-09-24T15:10Z | Version: 9 (2026-10-15: the testimonial list block, F-015)
// The approved Academy blocks for pages (F-010, R-070, AC-014). Editors choose blocks and content,
// never layout or styling: there is no raw HTML, custom CSS or inline style field, and rich text is
// limited to structural formatting (no h1, which the page hero owns; no alignment or colour).
// The set grows with slice S3 (programme, story, event, gallery, profile, timeline, download,
// structured Arabic), each rendered by an Academy component (F-008).
import {
  BlockquoteFeature,
  BoldFeature,
  FixedToolbarFeature,
  HeadingFeature,
  HorizontalRuleFeature,
  InlineToolbarFeature,
  ItalicFeature,
  LinkFeature,
  OrderedListFeature,
  ParagraphFeature,
  UnderlineFeature,
  UnorderedListFeature,
  lexicalEditor,
} from '@payloadcms/richtext-lexical'
import type { Block, TextFieldSingleValidation } from 'payload'

import { isSafeHref } from './href'
import { DOCUMENT_CATEGORIES } from './documents'
import { PEOPLE_LISTS } from './people'

/** The only formatting editors get. Headings start at h2: the page title is the one h1 (R-068). */
export const academyRichText = lexicalEditor({
  features: () => [
    ParagraphFeature(),
    HeadingFeature({ enabledHeadingSizes: ['h2', 'h3', 'h4'] }),
    BoldFeature(),
    ItalicFeature(),
    UnderlineFeature(),
    LinkFeature({
      enabledCollections: ['pages'],
      // No automatic links from typed addresses: one link kind, made on purpose (re-review finding).
      disableAutoLinks: true,
      // Payload's own URL check accepts javascript: links; ours allows site paths and https only.
      fields: ({ defaultFields }) =>
        defaultFields.map((field) =>
          'name' in field && field.name === 'url'
            ? ({
                ...field,
                validate: (value: unknown, options: { siblingData?: { linkType?: string } }) =>
                  options?.siblingData?.linkType === 'internal' || isSafeHref(value)
                    ? true
                    : HREF_MESSAGE,
              } as typeof field)
            : field,
        ),
    }),
    UnorderedListFeature(),
    OrderedListFeature(),
    BlockquoteFeature(),
    HorizontalRuleFeature(),
    InlineToolbarFeature(),
    FixedToolbarFeature(),
  ],
})

const HREF_MESSAGE = 'Use a path on this site, such as /admissions, or an https:// address.'

// The rule itself lives in href.ts, so browser components can use it without the editor config.
export { isSafeHref }

export const validateHref: TextFieldSingleValidation = (value) =>
  !value ? 'Enter a link.' : isSafeHref(value) ? true : HREF_MESSAGE

/**
 * Rich text as stored, with every link that is not safe replaced by "#". Applied at render, so a
 * link stored before validation, or by any other path, still cannot run script (review finding 1).
 */
export function sanitizeRichText<T>(data: T): T {
  const walk = (node: unknown): unknown => {
    if (Array.isArray(node)) return node.map(walk)
    if (!node || typeof node !== 'object') return node
    const copy: Record<string, unknown> = {}
    for (const [k, v] of Object.entries(node)) copy[k] = walk(v)
    if (copy.type === 'link' || copy.type === 'autolink') {
      const fields = (copy.fields ?? {}) as Record<string, unknown>
      // Payload renders an autolink's url whatever its linkType says, so an autolink is always
      // checked; an internal link renders from its document, never from url.
      const checkUrl = copy.type === 'autolink' || fields.linkType !== 'internal'
      if (checkUrl && !isSafeHref(fields.url)) {
        copy.fields = { ...fields, url: '#' }
      }
    }
    return copy
  }
  return walk(data) as T
}

export const RichTextBlock: Block = {
  slug: 'richText',
  labels: { singular: 'Text', plural: 'Text' },
  fields: [{ name: 'content', type: 'richText', editor: academyRichText, required: true }],
}

export const CallToActionBlock: Block = {
  slug: 'callToAction',
  labels: { singular: 'Call to action', plural: 'Calls to action' },
  fields: [
    { name: 'heading', type: 'text', required: true, maxLength: 80 },
    { name: 'text', type: 'textarea', maxLength: 280 },
    { name: 'label', type: 'text', required: true, maxLength: 40 },
    { name: 'href', type: 'text', required: true, validate: validateHref },
  ],
}

export const QuoteBlock: Block = {
  slug: 'quote',
  labels: { singular: 'Quote', plural: 'Quotes' },
  fields: [
    { name: 'quote', type: 'textarea', required: true, maxLength: 600 },
    { name: 'attribution', type: 'text', maxLength: 120 },
  ],
}

/** An Arabic letter, not only marks or digits: a block of Arabic text must hold some (F-019). */
const ARABIC = /(?=\p{Script=Arabic})\p{L}/u

/**
 * Arabic text beside the English content (F-019, R-079, AC-023; A-057): rendered right to left
 * with the Arabic language marked, in the Arabic face; verbatim Qur'anic text in the Qur'anic face
 * only (D-059). An English translation and a reference may follow, marked as English.
 */
export const ArabicTextBlock: Block = {
  slug: 'arabicText',
  labels: { singular: 'Arabic text', plural: 'Arabic texts' },
  fields: [
    {
      name: 'text',
      label: 'Arabic text',
      type: 'textarea',
      required: true,
      maxLength: 2000,
      validate: (value: unknown) =>
        typeof value === 'string' && ARABIC.test(value) ? true : 'Enter the text in Arabic.',
    },
    {
      name: 'kind',
      type: 'select',
      required: true,
      defaultValue: 'arabic',
      options: [
        { label: 'Arabic text', value: 'arabic' },
        { label: "Verbatim Qur'anic text (shown in the Qur'anic face)", value: 'quran' },
      ],
      admin: {
        description:
          "Choose Qur'anic only for exact verses. Qur'anic text is checked by a qualified reviewer before it is published (D-059).",
      },
    },
    { name: 'translation', label: 'English translation', type: 'textarea', maxLength: 2000 },
    {
      name: 'reference',
      type: 'text',
      maxLength: 120,
      admin: { description: 'Such as "Al-Baqarah 2:255", shown in English below the text.' },
    },
  ],
}

export const StatisticsBlock: Block = {
  slug: 'statistics',
  labels: { singular: 'Statistics', plural: 'Statistics' },
  fields: [
    { name: 'heading', type: 'text', maxLength: 80 },
    {
      name: 'items',
      type: 'array',
      required: true,
      minRows: 1,
      maxRows: 6,
      fields: [
        { name: 'value', type: 'text', required: true, maxLength: 16 },
        { name: 'label', type: 'text', required: true, maxLength: 60 },
      ],
    },
  ],
}

const ownSite = ({ data }: { data?: { site?: unknown } }) => {
  const site = data?.site
  const id = typeof site === 'object' && site ? (site as { id?: unknown }).id : site
  return id != null ? { site: { equals: id } } : true
}

/**
 * The newest published stories, optionally of one category or tag (F-012, D-082). It turns a page
 * into a story collection (SCR-010) or the news index (SCR-009); the page stays editorial.
 */
export const StoryListBlock: Block = {
  slug: 'storyList',
  labels: { singular: 'Story list', plural: 'Story lists' },
  fields: [
    { name: 'heading', type: 'text', maxLength: 80 },
    // Only the page's own site's categories and tags (F-012 review); the list reads that site only.
    {
      name: 'category',
      type: 'relationship',
      relationTo: 'story-categories',
      filterOptions: ownSite,
    },
    { name: 'tag', type: 'relationship', relationTo: 'story-tags', filterOptions: ownSite },
    {
      name: 'count',
      type: 'number',
      required: true,
      defaultValue: 6,
      min: 3,
      max: 12,
      admin: { description: 'How many of the newest stories to show, 3 to 12.' },
    },
  ],
}

/** The site's published programmes as cards, in their order (F-011, R-071). */
export const ProgrammeListBlock: Block = {
  slug: 'programmeList',
  labels: { singular: 'Programme list', plural: 'Programme lists' },
  fields: [{ name: 'heading', type: 'text', maxLength: 80 }],
}

/** The shown profiles of one people list of the site, in their order (F-014, R-074, AC-018). */
export const PeopleListBlock: Block = {
  slug: 'peopleList',
  labels: { singular: 'People list', plural: 'People lists' },
  fields: [
    { name: 'heading', type: 'text', maxLength: 80 },
    {
      name: 'list',
      type: 'select',
      required: true,
      options: PEOPLE_LISTS.map((l) => ({ ...l })),
      admin: {
        description: 'Shows the published profiles that appear in this list and are shown.',
      },
    },
  ],
}

/** The site's published testimonials with consent recorded, in their order (F-015, R-075, AC-019). */
export const TestimonialListBlock: Block = {
  slug: 'testimonialList',
  labels: { singular: 'Testimonial list', plural: 'Testimonial lists' },
  fields: [
    { name: 'heading', type: 'text', maxLength: 80 },
    {
      name: 'limit',
      type: 'number',
      min: 1,
      max: 48,
      defaultValue: 24,
      admin: { description: 'How many testimonials to show, 1 to 48.' },
    },
  ],
}

/** The site's published publications, newest first (F-017, R-077; SCR-015). */
export const PublicationListBlock: Block = {
  slug: 'publicationList',
  labels: { singular: 'Publication list', plural: 'Publication lists' },
  fields: [{ name: 'heading', type: 'text', maxLength: 80 }],
}

/** The site's published events, upcoming or past (F-013, R-073, AC-017; SCR-012). */
export const EventListBlock: Block = {
  slug: 'eventList',
  labels: { singular: 'Event list', plural: 'Event lists' },
  fields: [
    { name: 'heading', type: 'text', maxLength: 80 },
    {
      name: 'when',
      type: 'select',
      required: true,
      defaultValue: 'upcoming',
      options: [
        { label: 'Upcoming: soonest first; an event leaves once it ends', value: 'upcoming' },
        { label: 'Past: latest first', value: 'past' },
      ],
    },
    {
      name: 'count',
      type: 'number',
      required: true,
      defaultValue: 6,
      min: 3,
      max: 24,
      admin: { description: 'How many events to show, 3 to 24.' },
    },
  ],
}

/** The site's listed, published documents, optionally of one category (F-018, SCR-021). */
export const DocumentListBlock: Block = {
  slug: 'documentList',
  labels: { singular: 'Document list', plural: 'Document lists' },
  fields: [
    { name: 'heading', type: 'text', maxLength: 80 },
    {
      name: 'category',
      type: 'select',
      options: DOCUMENT_CATEGORIES.map((c) => ({ ...c })),
      admin: { description: 'Empty: every listed document of the site.' },
    },
  ],
}

/** One image of the media library, of the page's own site (F-020, D-086). */
export const ImageBlock: Block = {
  slug: 'image',
  labels: { singular: 'Image', plural: 'Images' },
  fields: [
    { name: 'image', type: 'upload', relationTo: 'media', required: true, filterOptions: ownSite },
    { name: 'caption', type: 'text', maxLength: 200 },
  ],
}

/** Several images shown as a grid (F-020, D-086; galleries as their own type are F-016). */
export const GalleryBlock: Block = {
  slug: 'gallery',
  labels: { singular: 'Gallery', plural: 'Galleries' },
  fields: [
    { name: 'heading', type: 'text', maxLength: 80 },
    {
      name: 'images',
      type: 'upload',
      relationTo: 'media',
      hasMany: true,
      required: true,
      minRows: 1,
      maxRows: 60,
      filterOptions: ownSite,
    },
  ],
}

/** One public form of the page's own site, such as the contact and enquiry form (F-028, D-092). */
export const FormBlock: Block = {
  slug: 'form',
  labels: { singular: 'Form', plural: 'Forms' },
  fields: [
    {
      name: 'form',
      type: 'relationship',
      relationTo: 'forms',
      required: true,
      filterOptions: ownSite,
      admin: { description: 'A closed form is not shown.' },
    },
  ],
}

/** The blocks of a story's body: the page blocks without a story list inside a story. */
export const STORY_BLOCKS: Block[] = [
  RichTextBlock,
  ImageBlock,
  GalleryBlock,
  CallToActionBlock,
  QuoteBlock,
  StatisticsBlock,
  ArabicTextBlock,
]

// Forms only on pages: a story is news, not a place to collect personal data.
export const PAGE_BLOCKS: Block[] = [
  ...STORY_BLOCKS,
  StoryListBlock,
  ProgrammeListBlock,
  PeopleListBlock,
  TestimonialListBlock,
  DocumentListBlock,
  EventListBlock,
  PublicationListBlock,
  FormBlock,
]
