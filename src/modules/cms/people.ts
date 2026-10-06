// Author: M Azim Abdul Majeed | Assisted-by: Claude Code | Created: 2026-10-06T09:30Z | Version: 1
// People profiles for the public site (F-014, R-074, AC-018; A-053): educators, leaders, board
// members and trustees, one record per person. A profile reaches the public only while it is
// published through the workflow (R-046) and its "Show on the public site" is on, and the database
// query itself says so (src/collections/People.ts): a hidden profile is never read for a page, a
// list, the sitemap or any later search. Every read here uses the public's access.
import type { Payload } from 'payload'

import type { Media, Person } from '../../payload-types'

type Id = number | string

/** The lists a profile can appear in, each shown by a People list block that names it. */
export const PEOPLE_LISTS = [
  { label: 'Educators', value: 'educators' },
  { label: 'Leadership', value: 'leadership' },
  { label: 'Board of directors', value: 'board' },
  { label: 'Trustees', value: 'trustees' },
] as const

export type PeopleList = (typeof PEOPLE_LISTS)[number]['value']

/** A profile as a card shows it. */
export interface PersonSummary {
  id: Id
  name: string
  role: string | null
  department: string | null
  biography: string | null
  image: Media | null
}

const toSummary = (p: Person): PersonSummary => ({
  id: p.id,
  name: p.name,
  role: p.role ?? null,
  department: p.department ?? null,
  biography: p.biography ?? null,
  image: p.image && typeof p.image === 'object' ? p.image : null,
})

/** The visible profiles of one list of a site, in their order, then by name. */
export async function listPeople(
  payload: Payload,
  site: Id,
  list: PeopleList,
): Promise<PersonSummary[]> {
  const found = await payload.find({
    collection: 'people',
    where: { and: [{ site: { equals: site } }, { lists: { in: [list] } }] },
    sort: ['order', 'name'],
    limit: 200,
    depth: 1,
    overrideAccess: false,
  })
  return found.docs.map(toSummary)
}

/** A page's blocks with each people-list block's profiles attached. */
export async function withPeopleLists<B extends { blockType: string }>(
  payload: Payload,
  site: Id,
  blocks: B[],
): Promise<Array<B & { people?: PersonSummary[] }>> {
  return Promise.all(
    blocks.map(async (block) => {
      if (block.blockType !== 'peopleList') return block
      const list = (block as unknown as { list?: PeopleList }).list
      return { ...block, people: list ? await listPeople(payload, site, list) : [] }
    }),
  )
}
