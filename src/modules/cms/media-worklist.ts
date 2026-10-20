// Author: M Azim Abdul Majeed | Assisted-by: Claude Code | Created: 2026-10-16T09:00Z | Version: 3 (2026-10-20: an assumed consent counts outside production only, A-062)
// The image-check worklist (F-020, F-032; D-086, D-089): the images that pages, stories, events,
// profiles, publications and testimonials actually use and that the public does not see yet, each
// once, in the order a publisher should check them. An image takes the rank of the most important
// item using it: the home page, then the pages named first, then programme pages, other pages,
// stories, events, profiles, publications and testimonials. Images nothing uses are only counted.
// Pure: src/scripts/media-worklist.ts writes it as a file, and src/modules/cms/media-worklist-staff.ts
// serves it to the admin worklist screen, limited to the sites the person's roles cover.
import { mediaIdsOf, mediaIssue, type MediaIssue, type MediaLike } from './media'

export const WORKLIST_COLLECTIONS = [
  'pages',
  'stories',
  'events',
  'people',
  'publications',
  'testimonials',
] as const

export type WorklistCollection = (typeof WORKLIST_COLLECTIONS)[number]

/** One item that may use images, as the script reads it (latest version, depth 0). */
type MediaUser = Parameters<typeof mediaIdsOf>[0]

export interface WorklistItem extends MediaUser {
  collection: WorklistCollection
  id: number | string
  /** Shown in the worklist. Testimonials are labelled by id only: the title is a person's name. */
  label: string
  slug?: string | null
  /** A page's kind: "programme" pages rank before other pages. */
  kind?: string | null
  /** The key of the item's site, which decides the site of an image that no longer exists. */
  site?: string | null
}

export interface WorklistMedia extends MediaLike {
  filename?: string | null
  site?: string | null
}

export interface WorklistRow {
  order: number
  mediaId: number | string
  filename: string
  site: string
  issue: MediaIssue
  /** What to do next, in words a publisher can follow. */
  todo: string
  usedBy: number
  firstUse: string
  allUses: string
}

export interface WorklistResult {
  rows: WorklistRow[]
  counts: {
    media: number
    used: number
    usedReady: number
    usedNotReady: Record<MediaIssue, number>
    unused: number
    unusedNotReady: number
  }
}

const TODO: Record<MediaIssue, string> = {
  missing: 'The item points at an image that no longer exists: replace it in the item',
  'no-alt': 'Write alternative text (or mark decorative), then answer "Shows a student"',
  'not-checked': 'Answer "Shows a student"',
  'no-consent': 'Shows a student: record the consent reference, or remove the image from the items',
}

const COLLECTION_ORDER: Record<WorklistCollection, number> = {
  pages: 0,
  stories: 1,
  events: 2,
  people: 3,
  publications: 4,
  testimonials: 5,
}

/** Lower is more important. `first` is a list of page slugs to check straight after the home page. */
export function itemRank(item: WorklistItem, first: string[] = []): number {
  if (item.collection === 'pages') {
    if (item.slug === 'home') return 0
    const named = item.slug ? first.indexOf(item.slug) : -1
    if (named >= 0) return 1 + named
    return item.kind === 'programme' ? 1_000 : 2_000
  }
  return 10_000 * (1 + COLLECTION_ORDER[item.collection])
}

const useName = (item: WorklistItem) =>
  `${item.collection}/${item.id}${item.collection === 'testimonials' ? '' : ` ${item.label}`}`

/**
 * `inScope` limits the rows and every count to the images of some sites (by site key); an image
 * that no longer exists belongs to the site of its most important use. Without it, every site.
 * `allowAssumed` is assumedConsentAllowed(getEnv()): an assumed consent (A-062) is no consent in
 * production, so those images come back on the list there.
 */
export function buildWorklist(
  items: WorklistItem[],
  media: WorklistMedia[],
  first: string[] = [],
  inScope: (site: string | null) => boolean = () => true,
  allowAssumed = false,
): WorklistResult {
  const byId = new Map(media.map((m) => [String(m.id), m]))
  const sorted = [...items].sort(
    (a, b) =>
      itemRank(a, first) - itemRank(b, first) ||
      (a.slug ?? a.label).localeCompare(b.slug ?? b.label) ||
      String(a.id).localeCompare(String(b.id)),
  )

  const uses = new Map<string, WorklistItem[]>()
  for (const item of sorted)
    for (const id of mediaIdsOf(item)) {
      const key = String(id)
      if (!uses.has(key)) uses.set(key, [])
      uses.get(key)!.push(item)
    }
  for (const [key, users] of uses) {
    const m = byId.get(key)
    if (m) {
      // Items use only images of their own site (mediaOfOwnSite), so the image's site decides.
      if (!inScope(m.site ?? null)) uses.delete(key)
      continue
    }
    // An image that no longer exists has no site of its own, and items of several sites may
    // still point at the same id: keep only the uses of sites in scope (review of 2026-10-19).
    const kept = users.filter((u) => inScope(u.site ?? null))
    if (kept.length) uses.set(key, kept)
    else uses.delete(key)
  }
  const scoped = media.filter((m) => inScope(m.site ?? null))

  const usedNotReady: Record<MediaIssue, number> = {
    missing: 0,
    'no-alt': 0,
    'not-checked': 0,
    'no-consent': 0,
  }
  const rows: Omit<WorklistRow, 'order'>[] = []
  let usedReady = 0
  // Map order is insertion order, and items were walked most important first.
  for (const [key, users] of uses) {
    const m = byId.get(key)
    const issue = mediaIssue(m, allowAssumed)
    if (issue === null) {
      usedReady++
      continue
    }
    usedNotReady[issue]++
    rows.push({
      mediaId: m?.id ?? key,
      filename: m?.filename ?? '',
      site: m?.site ?? users[0]!.site ?? '',
      issue,
      todo: TODO[issue],
      usedBy: users.length,
      firstUse: useName(users[0]!),
      allUses: users.map(useName).join('; '),
    })
  }

  const unusedMedia = scoped.filter((m) => !uses.has(String(m.id)))
  return {
    rows: rows.map((r, i) => ({ order: i + 1, ...r })),
    counts: {
      media: scoped.length,
      used: [...uses.keys()].filter((k) => byId.has(k)).length,
      usedReady,
      usedNotReady,
      unused: unusedMedia.length,
      unusedNotReady: unusedMedia.filter((m) => mediaIssue(m, allowAssumed) !== null).length,
    },
  }
}

const cell = (v: unknown) => {
  const s = String(v ?? '')
  return /[",\n\r]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s
}

/** The worklist as CSV, with the admin address of each image so a publisher can open it. */
export function worklistCsv(rows: WorklistRow[]): string {
  const head = [
    'order',
    'media id',
    'open in admin',
    'file',
    'site',
    'what is missing',
    'to do',
    'used by (count)',
    'most important use',
    'all uses',
    'done',
  ]
  const lines = rows.map((r) =>
    [
      r.order,
      r.mediaId,
      `/admin/collections/media/${r.mediaId}`,
      r.filename,
      r.site,
      r.issue,
      r.todo,
      r.usedBy,
      r.firstUse,
      r.allUses,
      '',
    ]
      .map(cell)
      .join(','),
  )
  return [head.join(','), ...lines].join('\r\n') + '\r\n'
}
