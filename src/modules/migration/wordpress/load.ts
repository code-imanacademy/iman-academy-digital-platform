// Author: M Azim Abdul Majeed | Assisted-by: Claude Code | Created: 2026-09-30T10:30Z | Version: 1
// Writes a load plan into the platform (F-032 slice B, D-050, D-073): categories and tags first,
// then stories and pages, each found again by its legacy source key so a second run updates what
// the first made instead of adding to it. Everything is saved as a draft through Payload with no
// signed-in person, so the collections' own hooks run (the workflow guard keeps it a draft, the
// address rules apply) and nothing is published: publishing goes through the workflow (R-046).
// An item already published is never changed by the import (D-050); it is reported. An address a
// person's own item already uses is reported, not taken over.
import type { Payload } from 'payload'

import type { LoadPlan, PlannedItem } from './load-plan'

export type ItemOutcome = 'created' | 'updated' | 'published-left' | 'address-taken' | 'failed'

export interface LoadResult {
  terms: Record<'created' | 'updated' | 'failed', number>
  items: Record<'pages' | 'stories', Record<ItemOutcome, number>>
  /** WordPress ids by outcome, for the report (never titles). */
  attention: { wpId: number; collection: string; outcome: ItemOutcome; detail?: string }[]
}

type Id = number | string

const emptyCounts = (): Record<ItemOutcome, number> => ({
  created: 0,
  updated: 0,
  'published-left': 0,
  'address-taken': 0,
  failed: 0,
})

export async function runLoad(payload: Payload, plan: LoadPlan, siteId: Id): Promise<LoadResult> {
  const result: LoadResult = {
    terms: { created: 0, updated: 0, failed: 0 },
    items: { pages: emptyCounts(), stories: emptyCounts() },
    attention: [],
  }

  const termIds = new Map<string, Id>()
  for (const t of plan.terms) {
    try {
      const found = (
        await payload.find({
          collection: t.collection,
          where: { and: [{ site: { equals: siteId } }, { legacySourceKey: { equals: t.key } }] },
          limit: 1,
          depth: 0,
          overrideAccess: true,
        })
      ).docs[0]
      if (found) {
        await payload.update({
          collection: t.collection,
          id: found.id,
          data: t.data,
          overrideAccess: true,
        })
        termIds.set(t.key, found.id)
        result.terms.updated++
      } else {
        const made = await payload.create({
          collection: t.collection,
          data: { ...t.data, site: siteId, legacySourceKey: t.key } as never,
          overrideAccess: true,
        })
        termIds.set(t.key, made.id)
        result.terms.created++
      }
    } catch (error) {
      result.terms.failed++
      result.attention.push({
        wpId: 0,
        collection: t.collection,
        outcome: 'failed',
        detail: `${t.key}: ${(error as Error).message}`,
      })
    }
  }

  for (const item of plan.items) {
    const outcome = await loadItem(payload, item, siteId, termIds).catch((error: Error) => ({
      outcome: 'failed' as const,
      detail: error.message,
    }))
    result.items[item.collection][outcome.outcome]++
    if (outcome.outcome !== 'created' && outcome.outcome !== 'updated')
      result.attention.push({ wpId: item.wpId, collection: item.collection, ...outcome })
  }
  return result
}

async function loadItem(
  payload: Payload,
  item: PlannedItem,
  siteId: Id,
  termIds: Map<string, Id>,
): Promise<{ outcome: ItemOutcome; detail?: string }> {
  const data: Record<string, unknown> = { ...item.data }
  if (item.collection === 'stories') {
    data.category = item.categoryKey ? (termIds.get(item.categoryKey) ?? null) : null
    data.tags = (item.tagKeys ?? []).map((k) => termIds.get(k)).filter((x) => x != null)
  }
  const found = (
    await payload.find({
      collection: item.collection,
      where: { and: [{ site: { equals: siteId } }, { legacySourceKey: { equals: item.key } }] },
      limit: 1,
      depth: 0,
      draft: true,
      overrideAccess: true,
    })
  ).docs[0] as { id: Id; _status?: string } | undefined
  if (found) {
    if (found._status === 'published') return { outcome: 'published-left' }
    await payload.update({
      collection: item.collection,
      id: found.id,
      data: data as never,
      draft: true,
      overrideAccess: true,
    })
    return { outcome: 'updated' }
  }
  const taken = (
    await payload.find({
      collection: item.collection,
      where: { and: [{ site: { equals: siteId } }, { slug: { equals: data.slug } }] },
      limit: 1,
      depth: 0,
      draft: true,
      overrideAccess: true,
    })
  ).docs[0]
  if (taken) return { outcome: 'address-taken', detail: `already used by item ${taken.id}` }
  await payload.create({
    collection: item.collection,
    data: { ...data, site: siteId, legacySourceKey: item.key, _status: 'draft' } as never,
    draft: true,
    overrideAccess: true,
  })
  return { outcome: 'created' }
}
