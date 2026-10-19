// Author: M Azim Abdul Majeed | Assisted-by: Claude Code | Created: 2026-10-19T09:00Z | Version: 1
// Reads what the image-check worklist is built from (F-020; D-086, D-089): the latest version,
// draft or published, of every item that can use images, and every image with what decides
// whether it is public. Shared by the CSV script (src/scripts/media-worklist.ts) and the admin
// worklist screen (SCR-108, A-061), so both list the same images in the same order. Reads only,
// with access overridden: the caller limits what it shows to the person asking.
import type { Payload } from 'payload'

import { WORKLIST_COLLECTIONS, type WorklistItem, type WorklistMedia } from './media-worklist'

export interface LoadedMedia extends WorklistMedia {
  siteId: number | string | null
  /** The small copy of the image (D-087), served through the same checked route as the file. */
  thumbnail: string | null
}

export interface WorklistInput {
  items: WorklistItem[]
  media: LoadedMedia[]
  /** Site id to site key. */
  sites: Map<string, string>
}

async function all<T>(payload: Payload, collection: string, draft: boolean): Promise<T[]> {
  const docs: T[] = []
  for (let page = 1; ; page++) {
    const batch = await payload.find({
      collection: collection as never,
      limit: 100,
      page,
      depth: 0,
      sort: 'id',
      draft,
      overrideAccess: true,
    })
    docs.push(...(batch.docs as T[]))
    if (!batch.hasNextPage) break
  }
  return docs
}

const idOf = (v: unknown) =>
  v && typeof v === 'object' ? (v as { id?: number | string }).id : (v as number | string)

export async function loadWorklistInput(payload: Payload): Promise<WorklistInput> {
  const sites = new Map(
    (await all<{ id: number; key: string }>(payload, 'sites', false)).map((s) => [
      String(s.id),
      s.key,
    ]),
  )
  const siteKey = (v: unknown) => {
    const id = idOf(v)
    return id == null ? null : (sites.get(String(id)) ?? null)
  }

  const items: WorklistItem[] = []
  for (const collection of WORKLIST_COLLECTIONS) {
    const useAsTitle = payload.collections[collection].config.admin.useAsTitle ?? 'id'
    // The latest version, draft or published: what will be published is what needs checking.
    for (const doc of await all<Record<string, unknown>>(payload, collection, true))
      items.push({
        ...doc,
        collection,
        id: doc.id as number,
        label: String(doc[useAsTitle] ?? ''),
        slug: (doc.slug as string | undefined) ?? null,
        kind: (doc.kind as string | undefined) ?? null,
        site: siteKey(doc.site),
      })
  }

  const media: LoadedMedia[] = (await all<Record<string, unknown>>(payload, 'media', false)).map(
    (m) => {
      const sizes = m.sizes as { thumbnail?: { url?: string | null } } | undefined
      return {
        id: m.id as number,
        filename: m.filename as string | null,
        alt: m.alt as string | null,
        decorative: m.decorative as boolean | null,
        showsStudent: m.showsStudent as string | null,
        consentReference: m.consentReference as string | null,
        site: siteKey(m.site),
        siteId: idOf(m.site) ?? null,
        thumbnail: sizes?.thumbnail?.url ?? (m.url as string | null) ?? null,
      }
    },
  )

  return { items, media, sites }
}
