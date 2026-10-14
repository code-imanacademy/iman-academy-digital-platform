// Author: M Azim Abdul Majeed | Assisted-by: Claude Code | Created: 2026-09-26T10:00Z | Version: 1
// The dry run of the WordPress import (F-032 slice A, D-073): reads every published page, post and
// old event in the package and reports what the loader would receive, as counts with their
// denominators (migration-plan.md section 7.9). The report carries WordPress ids, outcome codes and
// file paths only, never titles or page text (migration-plan.md section 7.1). It writes nothing.
import type { WpPackage } from './package'
import { ImageResolver } from './package'
import type { ItemResult, Outcome } from './read'
import { blockImages, isImported, readItem } from './read'
import type { Block } from './types'

/** The denominators the inventory and the owner's decisions give (migration-plan.md 7.9, D-070, D-068). */
export const EXPECTED = { page: 72, post: 28, tribe_events: 9, attachments: 863 } as const

export interface ItemRow {
  wpId: number
  wpType: string
  builder: ItemResult['builder']
  target: ItemResult['target']
  intendedType?: string
  outcome: Outcome
  flags: string[]
  blocks: Record<string, number>
  images: number
  hiddenElements: number
  responsiveDuplicates: number
}

export interface DryRunReport {
  generatedAt: string
  items: {
    byType: Record<string, { read: number; expected?: number }>
    byOutcome: Record<Outcome, number>
    byBuilder: Record<string, number>
    byTarget: Record<string, number>
    intendedTypes: Record<string, number[]>
    /** Flag code to the WordPress ids that carry it. */
    flags: Record<string, number[]>
    hiddenElements: number
    responsiveDuplicates: number
  }
  blocks: Record<string, number> & { arabic: number }
  images: {
    attachmentsRegistered: number
    attachmentsWithFile: number
    /** Distinct references by how they resolved. */
    referenced: Record<string, number>
    /** Registered attachments that some imported item uses, of all registered. */
    attachmentsUsed: number
    /** D-071: unregistered upload files that a page uses. These are imported; the rest are not. */
    unregisteredUsed: string[]
    missingRefs: { wpId: number; ref: string }[]
    galleryFiles: number
    sliderFiles: number
  }
  rows: ItemRow[]
}

function countKinds(blocks: Block[], into: Record<string, number>): void {
  for (const b of blocks) {
    into[b.kind] = (into[b.kind] ?? 0) + 1
    if (b.kind === 'accordion') for (const item of b.items) countKinds(item.body, into)
  }
}

function countArabic(blocks: Block[]): number {
  return blocks.reduce((n, b) => {
    if ((b.kind === 'paragraph' || b.kind === 'heading') && b.lang === 'ar') return n + 1
    if (b.kind === 'accordion')
      return n + b.items.reduce((m, item) => m + countArabic(item.body), 0)
    return n
  }, 0)
}

const bump = (rec: Record<string, number>, key: string, by = 1) => {
  rec[key] = (rec[key] ?? 0) + by
}

export function dryRun(pkg: WpPackage, now = new Date()): DryRunReport {
  const resolver = new ImageResolver(pkg)
  const results = [...pkg.posts.values()]
    .filter(isImported)
    .map((post) => readItem(pkg, resolver, post))

  const byType: DryRunReport['items']['byType'] = {}
  for (const [type, expected] of Object.entries(EXPECTED))
    if (type !== 'attachments') byType[type] = { read: 0, expected }
  const byOutcome: Record<Outcome, number> = { clean: 0, 'needs-restructuring': 0, empty: 0 }
  const byBuilder: Record<string, number> = {}
  const byTarget: Record<string, number> = {}
  const intendedTypes: Record<string, number[]> = {}
  const flags: Record<string, number[]> = {}
  const blocks = { arabic: 0 } as DryRunReport['blocks']
  const referenced: Record<string, number> = {}
  const seenRefs = new Set<string>()
  const usedAttachments = new Set<number>()
  const unregisteredUsed = new Set<string>()
  const missingRefs: DryRunReport['images']['missingRefs'] = []
  const rows: ItemRow[] = []

  for (const r of results) {
    byType[r.wpType] ??= { read: 0 }
    byType[r.wpType]!.read++
    byOutcome[r.outcome]++
    bump(byBuilder, r.builder)
    bump(byTarget, r.target)
    if (r.intendedType) (intendedTypes[r.intendedType] ??= []).push(r.wpId)
    for (const f of r.flags) {
      const key = f.detail ? `${f.code}:${f.detail}` : f.code
      const ids = (flags[key] ??= [])
      if (!ids.includes(r.wpId)) ids.push(r.wpId)
    }
    const kinds: Record<string, number> = {}
    countKinds(r.blocks, kinds)
    for (const [kind, n] of Object.entries(kinds)) bump(blocks, kind, n)
    blocks.arabic += countArabic(r.blocks)

    for (const img of r.images) {
      const key = JSON.stringify(img.ref)
      const res = img.resolution
      if (res.status === 'attachment' || res.status === 'attachment-without-file')
        usedAttachments.add(res.attachmentId)
      if (res.status === 'unregistered') unregisteredUsed.add(res.file)
      if (res.status === 'missing')
        missingRefs.push({
          wpId: r.wpId,
          // A path comes from page markup, so it is not copied into the report (migration-plan 7.1).
          ref: 'attachmentId' in img.ref ? `attachment ${img.ref.attachmentId}` : 'path',
        })
      if (seenRefs.has(key)) continue
      seenRefs.add(key)
      bump(referenced, res.status)
    }

    rows.push({
      wpId: r.wpId,
      wpType: r.wpType,
      builder: r.builder,
      target: r.target,
      ...(r.intendedType ? { intendedType: r.intendedType } : {}),
      outcome: r.outcome,
      flags: r.flags.map((f) => (f.detail ? `${f.code}:${f.detail}` : f.code)),
      blocks: kinds,
      images: blockImages(r.blocks).length,
      hiddenElements: r.hiddenElements,
      responsiveDuplicates: r.responsiveDuplicates,
    })
  }

  const attachments = [...pkg.posts.values()].filter((p) => p.type === 'attachment')
  const files = [...pkg.files]
  return {
    generatedAt: now.toISOString(),
    items: {
      byType,
      byOutcome,
      byBuilder,
      byTarget,
      intendedTypes,
      flags,
      hiddenElements: results.reduce((n, r) => n + r.hiddenElements, 0),
      responsiveDuplicates: results.reduce((n, r) => n + r.responsiveDuplicates, 0),
    },
    blocks,
    images: {
      attachmentsRegistered: attachments.length,
      attachmentsWithFile: attachments.filter((a) => resolver.attachmentFile(a.id) !== undefined)
        .length,
      referenced,
      attachmentsUsed: usedAttachments.size,
      unregisteredUsed: [...unregisteredUsed].sort(),
      missingRefs,
      galleryFiles: files.filter((f) => f.startsWith('gallery/') || f.startsWith('gallery-old/'))
        .length,
      sliderFiles: files.filter((f) => f.startsWith('uploads/revslider/')).length,
    },
    rows: rows.sort((a, b) => a.wpId - b.wpId),
  }
}

/** A plain-text summary for the terminal: counts and denominators only. */
export function formatSummary(r: DryRunReport): string {
  const total = r.rows.length
  const lines = [`WordPress import dry run, ${r.generatedAt}`, '']
  lines.push('Items read (N of expected):')
  for (const [type, c] of Object.entries(r.items.byType))
    lines.push(`  ${type}: ${c.read}${c.expected !== undefined ? ` of ${c.expected}` : ''}`)
  lines.push(
    `Outcomes, of ${total}: ${Object.entries(r.items.byOutcome)
      .map(([k, v]) => `${k} ${v}`)
      .join(', ')}`,
  )
  lines.push(
    `Builders, of ${total}: ${Object.entries(r.items.byBuilder)
      .map(([k, v]) => `${k} ${v}`)
      .join(', ')}`,
  )
  lines.push(
    `Targets, of ${total}: ${Object.entries(r.items.byTarget)
      .map(([k, v]) => `${k} ${v}`)
      .join(', ')}`,
  )
  lines.push(
    `Pages of unbuilt types (import as draft pages, D-073): ${
      Object.entries(r.items.intendedTypes)
        .map(([k, ids]) => `${k} ${ids.length}`)
        .join(', ') || 'none'
    }`,
  )
  lines.push(
    `Hidden elements skipped: ${r.items.hiddenElements}; responsive duplicates skipped: ${r.items.responsiveDuplicates}`,
  )
  lines.push('Flags (items carrying each, of ' + total + '):')
  for (const [code, ids] of Object.entries(r.items.flags).sort())
    lines.push(`  ${code}: ${ids.length}`)
  lines.push(
    `Blocks: ${Object.entries(r.blocks)
      .map(([k, v]) => `${k} ${v}`)
      .join(', ')}`,
  )
  const i = r.images
  lines.push(
    `Attachments with their file: ${i.attachmentsWithFile} of ${i.attachmentsRegistered} registered (expected ${EXPECTED.attachments})`,
  )
  lines.push(
    `Attachments used by imported items: ${i.attachmentsUsed} of ${i.attachmentsRegistered}`,
  )
  lines.push(
    `Distinct image references by resolution: ${Object.entries(i.referenced)
      .map(([k, v]) => `${k} ${v}`)
      .join(', ')}`,
  )
  lines.push(`Unregistered upload files pages use (D-071, imported): ${i.unregisteredUsed.length}`)
  lines.push(`Image references not in the package: ${i.missingRefs.length}`)
  lines.push(`Gallery files (D-066, D-071): ${i.galleryFiles}; slider files: ${i.sliderFiles}`)
  return lines.join('\n')
}
