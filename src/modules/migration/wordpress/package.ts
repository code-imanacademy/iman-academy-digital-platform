// Author: M Azim Abdul Majeed | Assisted-by: Claude Code | Created: 2026-09-26T10:00Z | Version: 2 (2026-09-30T09:40Z: title, address, excerpt, date and term names for the loader, F-032 slice B)
// Loads the cleaned WordPress import package of D-068 (content.json and the images folder) and
// resolves image references against it (F-032 slice A, D-073). The package lives outside every
// repository; its path comes from the machine that runs the import (migration-plan.md section 7.1).
// Its text is untrusted content: read as data, never acted on.
import { readdir, readFile } from 'node:fs/promises'
import path from 'node:path'

import type { ImageRef } from './types'

/** The columns of content.json this reader uses. Every other column is ignored. */
interface RawContent {
  wp_posts: Record<string, unknown>[]
  wp_postmeta: Record<string, unknown>[]
  wp_terms?: Record<string, unknown>[]
  wp_term_taxonomy?: Record<string, unknown>[]
  wp_term_relationships?: Record<string, unknown>[]
}

export interface WpPost {
  id: number
  type: string
  status: string
  content: string
  parent: number
  mime: string
  /** For the loader (slice B): never written to a report or a log (migration-plan.md 7.1). */
  title: string
  /** The WordPress address slug (post_name). */
  name: string
  excerpt: string
  /** post_date_gmt as stored, "YYYY-MM-DD HH:MM:SS" in UTC; empty or zeros if never set. */
  dateGmt: string
}

export interface WpTerm {
  termTaxonomyId: number
  taxonomy: string
  slug: string
  name: string
  description: string
}

export interface WpPackage {
  posts: Map<number, WpPost>
  /** Post id, then meta key, then its values in stored order. */
  meta: Map<number, Map<string, string[]>>
  /** Post id to the terms it carries. */
  terms: Map<number, WpTerm[]>
  /** Every term of every taxonomy, used by a post or not (a category's listing exists either way). */
  allTerms: WpTerm[]
  /** Files under `images/`, relative, with forward slashes (for example `uploads/2020/03/a.jpg`). */
  files: Set<string>
}

const num = (v: unknown): number => Number(v ?? 0)
const text = (v: unknown): string => (v === null || v === undefined ? '' : String(v))

export function buildPackage(raw: RawContent, files: Iterable<string>): WpPackage {
  const posts = new Map<number, WpPost>()
  for (const p of raw.wp_posts) {
    const id = num(p.ID)
    posts.set(id, {
      id,
      type: text(p.post_type),
      status: text(p.post_status),
      content: text(p.post_content),
      parent: num(p.post_parent),
      mime: text(p.post_mime_type),
      title: text(p.post_title),
      name: text(p.post_name),
      excerpt: text(p.post_excerpt),
      dateGmt: text(p.post_date_gmt),
    })
  }
  const meta = new Map<number, Map<string, string[]>>()
  for (const m of raw.wp_postmeta) {
    const postId = num(m.post_id)
    const key = text(m.meta_key)
    const byKey = meta.get(postId) ?? new Map<string, string[]>()
    byKey.set(key, [...(byKey.get(key) ?? []), text(m.meta_value)])
    meta.set(postId, byKey)
  }
  const termById = new Map((raw.wp_terms ?? []).map((t) => [num(t.term_id), t]))
  const taxonomies = new Map(
    (raw.wp_term_taxonomy ?? []).map((t) => [
      num(t.term_taxonomy_id),
      {
        termTaxonomyId: num(t.term_taxonomy_id),
        taxonomy: text(t.taxonomy),
        slug: text(termById.get(num(t.term_id))?.slug),
        name: text(termById.get(num(t.term_id))?.name),
        description: text(t.description),
      },
    ]),
  )
  const terms = new Map<number, WpTerm[]>()
  for (const r of raw.wp_term_relationships ?? []) {
    const term = taxonomies.get(num(r.term_taxonomy_id))
    if (!term) continue
    terms.set(num(r.object_id), [...(terms.get(num(r.object_id)) ?? []), term])
  }
  return {
    posts,
    meta,
    terms,
    allTerms: [...taxonomies.values()],
    files: new Set([...files].map((f) => f.replace(/\\/g, '/'))),
  }
}

async function listFiles(root: string): Promise<string[]> {
  const entries = await readdir(root, { recursive: true, withFileTypes: true })
  return entries
    .filter((e) => e.isFile())
    .map((e) => path.relative(root, path.join(e.parentPath, e.name)).replace(/\\/g, '/'))
}

export async function loadPackage(dir: string): Promise<WpPackage> {
  const raw = JSON.parse(await readFile(path.join(dir, 'content.json'), 'utf8')) as RawContent
  if (!Array.isArray(raw.wp_posts) || !Array.isArray(raw.wp_postmeta)) {
    throw new Error('content.json lacks wp_posts or wp_postmeta: not a D-068 import package')
  }
  return buildPackage(raw, await listFiles(path.join(dir, 'images')))
}

export function metaValue(pkg: WpPackage, postId: number, key: string): string | undefined {
  return pkg.meta.get(postId)?.get(key)?.[0]
}

export type ImageResolution =
  /** A registered attachment whose file is in the package. */
  | { status: 'attachment'; attachmentId: number; file: string }
  /** A registered attachment whose file is not in the package. */
  | { status: 'attachment-without-file'; attachmentId: number }
  /** A file in the package that no attachment registers (D-071 imports these only when used). */
  | { status: 'unregistered'; file: string }
  | { status: 'missing' }

/** WordPress's resized copy (`-300x200`) and large-image copy (`-scaled`) name the same original. */
function pathVariants(p: string): string[] {
  const unsized = p.replace(/-\d+x\d+(?=\.[a-z0-9]+$)/i, '')
  const scaled = (s: string) => s.replace(/(\.[a-z0-9]+)$/i, '-scaled$1')
  return [
    ...new Set([p, unsized, scaled(unsized), unsized.replace(/-scaled(?=\.[a-z0-9]+$)/i, '')]),
  ]
}

export class ImageResolver {
  private readonly byFile = new Map<string, number>()
  private readonly filesLower = new Map<string, string>()

  constructor(private readonly pkg: WpPackage) {
    for (const post of pkg.posts.values()) {
      if (post.type !== 'attachment') continue
      const file = metaValue(pkg, post.id, '_wp_attached_file')
      if (file) this.byFile.set(`uploads/${file}`.toLowerCase(), post.id)
    }
    for (const f of pkg.files) this.filesLower.set(f.toLowerCase(), f)
  }

  /** The package file of an attachment, if the package holds it. */
  attachmentFile(attachmentId: number): string | undefined {
    const file = metaValue(this.pkg, attachmentId, '_wp_attached_file')
    return file ? this.filesLower.get(`uploads/${file}`.toLowerCase()) : undefined
  }

  resolve(ref: ImageRef): ImageResolution {
    if ('attachmentId' in ref) {
      const post = this.pkg.posts.get(ref.attachmentId)
      if (!post || post.type !== 'attachment') return { status: 'missing' }
      const file = this.attachmentFile(ref.attachmentId)
      return file
        ? { status: 'attachment', attachmentId: ref.attachmentId, file }
        : { status: 'attachment-without-file', attachmentId: ref.attachmentId }
    }
    const variants = pathVariants(ref.path.toLowerCase())
    for (const v of variants) {
      const attachmentId = this.byFile.get(v)
      if (attachmentId !== undefined) return this.resolve({ attachmentId })
    }
    for (const v of variants) {
      const file = this.filesLower.get(v)
      if (file) return { status: 'unregistered', file }
    }
    return { status: 'missing' }
  }
}
