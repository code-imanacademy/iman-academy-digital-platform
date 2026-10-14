// Author: M Azim Abdul Majeed | Assisted-by: Claude Code | Created: 2026-10-06T08:00Z | Version: 1
// Programmes (F-011, R-071, AC-015; A-052): a programme is a page of the kind "programme", so it
// keeps the page's address, workflow, search fields and redirects, and carries its facts as fields:
// the age and year range, a curriculum summary, outcomes, a card image, its place in the order and
// an admissions call to action. A programme is not published without its range, curriculum summary
// and call to action (AC-015). Every public read uses the public's access (R-046).
import { APIError, type CollectionBeforeChangeHook, type Field, type Payload } from 'payload'

import type { Media, Page } from '../../payload-types'
import { isSafeHref } from './href'

type Id = number | string

/** Where a programme's call to action leads when staff set nothing else: the admissions page. */
export const PROGRAMME_CTA_DEFAULT = {
  label: 'Apply for admission',
  href: '/en/explore/admissions-page',
}

const isProgramme = (data: Partial<Page> | undefined) => data?.kind === 'programme'

/** The page fields of a programme, shown only when the page's kind is "programme". */
export const programmeFields: Field[] = [
  {
    name: 'kind',
    type: 'select',
    required: true,
    defaultValue: 'page',
    options: [
      { label: 'Page', value: 'page' },
      { label: 'Programme', value: 'programme' },
    ],
    admin: {
      position: 'sidebar',
      description: 'A programme shows its facts under the heading and appears in programme lists.',
    },
  },
  {
    name: 'programme',
    type: 'group',
    label: 'Programme facts',
    admin: { condition: (data) => isProgramme(data) },
    fields: [
      {
        name: 'ageRange',
        type: 'text',
        maxLength: 40,
        admin: { description: 'Such as "Ages 2 to 5". A range of ages or of years is needed.' },
      },
      {
        name: 'yearRange',
        type: 'text',
        maxLength: 40,
        admin: { description: 'Such as "Grades 1 to 5".' },
      },
      {
        name: 'curriculum',
        label: 'Curriculum summary',
        type: 'textarea',
        maxLength: 600,
        admin: { description: 'Two or three sentences: what and how the programme teaches.' },
      },
      {
        name: 'outcomes',
        type: 'array',
        maxRows: 8,
        labels: { singular: 'Outcome', plural: 'Outcomes' },
        fields: [{ name: 'text', type: 'text', required: true, maxLength: 160 }],
      },
      {
        name: 'cardImage',
        type: 'upload',
        relationTo: 'media',
        admin: { description: 'Shown on the programme card in programme lists.' },
      },
      {
        name: 'order',
        type: 'number',
        min: 0,
        max: 99,
        admin: { description: 'Lists show programmes from the lowest number up.' },
      },
      {
        name: 'callToAction',
        type: 'group',
        label: 'Call to action',
        fields: [
          {
            name: 'label',
            type: 'text',
            maxLength: 40,
            defaultValue: PROGRAMME_CTA_DEFAULT.label,
          },
          {
            name: 'href',
            label: 'Link',
            type: 'text',
            defaultValue: PROGRAMME_CTA_DEFAULT.href,
            admin: { description: 'A path on this site, such as /en/explore/admissions-page.' },
          },
        ],
      },
    ],
  },
]

type Facts = NonNullable<Page['programme']>

/** What a programme still lacks before it may be published, as messages. Pure. */
export function missingProgrammeFacts(facts: Facts | null | undefined): string[] {
  const missing: string[] = []
  if (!facts?.ageRange?.trim() && !facts?.yearRange?.trim())
    missing.push('an age range or a year range')
  if (!facts?.curriculum?.trim()) missing.push('a curriculum summary')
  const cta = facts?.callToAction
  if (!cta?.label?.trim() || !cta.href || !isSafeHref(cta.href))
    missing.push('a call to action with a safe link')
  return missing
}

/** Refuses publishing a programme without its facts (AC-015); drafts may be incomplete. */
export const programmeComplete: CollectionBeforeChangeHook = ({ data, originalDoc }) => {
  if (data._status !== 'published') return data
  const merged = { ...originalDoc, ...data } as Partial<Page>
  if (!isProgramme(merged)) return data
  const missing = missingProgrammeFacts(merged.programme)
  if (missing.length)
    throw new APIError(
      `A programme needs ${missing.join(', ')} before it is published.`,
      400,
      null,
      true,
    )
  return data
}

/** The range a programme shows: its ages and its years, either or both. Pure. */
export function programmeRange(facts: Pick<Facts, 'ageRange' | 'yearRange'> | null | undefined) {
  return [facts?.ageRange, facts?.yearRange]
    .map((s) => s?.trim())
    .filter(Boolean)
    .join(' · ')
}

/** A programme as a card shows it. */
export interface ProgrammeSummary {
  id: Id
  title: string
  href: string
  range: string
  curriculum: string
  image: Media | null
}

const toSummary = (p: Page): ProgrammeSummary => ({
  id: p.id,
  title: p.title,
  href: `/${p.slug}`,
  range: programmeRange(p.programme),
  curriculum: p.programme?.curriculum ?? '',
  image:
    p.programme?.cardImage && typeof p.programme.cardImage === 'object'
      ? p.programme.cardImage
      : null,
})

/** The published programmes of a site, in their order, then by title. */
export async function listProgrammes(payload: Payload, site: Id): Promise<ProgrammeSummary[]> {
  const found = await payload.find({
    collection: 'pages',
    where: { and: [{ site: { equals: site } }, { kind: { equals: 'programme' } }] },
    sort: ['programme.order', 'title'],
    limit: 24,
    depth: 1,
    overrideAccess: false,
  })
  return found.docs.map(toSummary)
}

/** A page's blocks with each programme-list block's programmes attached (read once per page). */
export async function withProgrammeLists<B extends { blockType: string }>(
  payload: Payload,
  site: Id,
  blocks: B[],
): Promise<Array<B & { programmes?: ProgrammeSummary[] }>> {
  if (!blocks.some((b) => b.blockType === 'programmeList')) return blocks
  const programmes = await listProgrammes(payload, site)
  return blocks.map((b) => (b.blockType === 'programmeList' ? { ...b, programmes } : b))
}
