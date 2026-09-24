// Author: M Azim Abdul Majeed | Assisted-by: Claude Code | Created: 2026-09-24T15:10Z | Version: 3 (2026-09-24T17:40Z: no automatic links; every autolink address checked, re-review finding)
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

/** A link is a path on this site or an https address; never javascript:, data: or another scheme. */
export function isSafeHref(value: unknown): value is string {
  if (typeof value !== 'string' || !value) return false
  if (/^\/(?![/\\])[^\s\\]*$/.test(value)) return true
  try {
    return new URL(value).protocol === 'https:'
  } catch {
    return false
  }
}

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

export const PAGE_BLOCKS: Block[] = [RichTextBlock, CallToActionBlock, QuoteBlock, StatisticsBlock]
