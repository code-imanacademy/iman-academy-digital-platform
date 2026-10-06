// Author: M Azim Abdul Majeed | Assisted-by: Claude Code | Created: 2026-10-06T14:00Z | Version: 1
// Documents and downloads (F-018, R-078, AC-022; A-054): a policy, form or other download has one
// stable public address, /en/documents/<slug>, which always serves the document's current file.
// Each uploaded file is a version that is never replaced or deleted (R-078, PRD 3.3); the document
// record names the version in force and moves through the editorial workflow (R-046), so a new
// version reaches the public only when it is published. Files are read by staff only through the
// API; the public gets the current file of a published document through the address, and nothing
// else (src/app/(frontend)/en/documents/[slug]/route.ts).
import path from 'node:path'

import type { Payload } from 'payload'

import type { Document, DocumentFile } from '../../payload-types'

type Id = number | string

export const DOCUMENTS_BASE = '/en/documents'
export const documentHref = (slug: string) => `${DOCUMENTS_BASE}/${slug}`

/** The file types a document version may be: PDF only for now (A-054). */
export const DOCUMENT_TYPES = ['application/pdf']

/** Where document versions are stored: beside the media library, never under the public folder. */
export const documentsDir = (mediaDir: string) => path.join(mediaDir, 'documents')

export const DOCUMENT_CATEGORIES = [
  { label: 'Admissions', value: 'admissions' },
  { label: 'Policies', value: 'policies' },
  { label: 'Forms', value: 'forms' },
  { label: 'Other', value: 'other' },
] as const

export type DocumentCategory = (typeof DOCUMENT_CATEGORIES)[number]['value']

const idOf = (v: unknown): Id | null =>
  v == null ? null : typeof v === 'object' ? ((v as { id?: Id }).id ?? null) : (v as Id)

/** The published document of a site at its address, with its current file, or null. */
export async function findPublicDocument(
  payload: Payload,
  site: Id,
  slug: string,
): Promise<{ document: Document; file: DocumentFile } | null> {
  const found = await payload.find({
    collection: 'documents',
    where: { and: [{ site: { equals: site } }, { slug: { equals: slug } }] },
    limit: 1,
    depth: 0,
    overrideAccess: false,
  })
  const document = found.docs[0]
  const fileId = idOf(document?.current)
  if (!document || fileId == null) return null
  // The file collection is staff-only; the public reaches only this, the current version.
  // A missing version is a 404; any other failure is raised, so it is seen and logged, never
  // passed off as "not found" (review of 2026-10-06).
  const file = await payload
    .findByID({ collection: 'document-files', id: fileId, depth: 0, overrideAccess: true })
    .catch((error: unknown) => {
      if ((error as { status?: number }).status === 404) return null
      throw error
    })
  if (!file || idOf(file.document) !== document.id || idOf(file.site) !== idOf(document.site))
    return null
  return { document, file }
}

/** A document as a list shows it. */
export interface DocumentSummary {
  id: Id
  title: string
  href: string
  summary: string | null
  category: DocumentCategory | null
  effectiveDate: string | null
}

/** The listed, published documents of a site, optionally of one category, by title. */
export async function listDocuments(
  payload: Payload,
  site: Id,
  category?: DocumentCategory | null,
): Promise<DocumentSummary[]> {
  const found = await payload.find({
    collection: 'documents',
    where: {
      and: [
        { site: { equals: site } },
        { visibility: { equals: 'listed' } },
        ...(category ? [{ category: { equals: category } }] : []),
      ],
    },
    sort: 'title',
    limit: 200,
    depth: 0,
    overrideAccess: false,
  })
  return found.docs.map((d) => ({
    id: d.id,
    title: d.title,
    href: documentHref(d.slug),
    summary: d.summary ?? null,
    category: (d.category as DocumentCategory | null | undefined) ?? null,
    effectiveDate: d.effectiveDate ?? null,
  }))
}

/** A page's blocks with each document-list block's documents attached. */
export async function withDocumentLists<B extends { blockType: string }>(
  payload: Payload,
  site: Id,
  blocks: B[],
): Promise<Array<B & { documents?: DocumentSummary[] }>> {
  return Promise.all(
    blocks.map(async (block) => {
      if (block.blockType !== 'documentList') return block
      const category = (block as unknown as { category?: DocumentCategory | null }).category
      return { ...block, documents: await listDocuments(payload, site, category) }
    }),
  )
}
