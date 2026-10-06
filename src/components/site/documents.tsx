// Author: M Azim Abdul Majeed | Assisted-by: Claude Code | Created: 2026-10-06T14:40Z | Version: 1
// The Academy component of documents and downloads (F-018, R-078; SCR-021, SCR-003): the list of a
// document-list block, each document with its title, summary and effective date, linked at its
// stable address. Design tokens only (AC-009); headings start at h2 (R-068). It renders what it is
// given and reads nothing itself.
import { FileText } from 'lucide-react'

import type { DocumentSummary } from '../../modules/cms/documents'
import { formatStoryDate } from '../../modules/cms/stories'

export function DocumentList({
  documents,
  headingLevel = 3,
}: {
  documents: DocumentSummary[]
  headingLevel?: 2 | 3
}) {
  if (!documents.length) return <p className="text-muted-foreground">No documents yet.</p>
  const Heading = headingLevel === 2 ? 'h2' : 'h3'
  return (
    <ul className="flex flex-col gap-4">
      {documents.map((d) => (
        <li key={d.id} className="flex gap-4 rounded-lg border border-border p-5">
          <FileText aria-hidden="true" className="mt-1 shrink-0 text-secondary" size={24} />
          <div className="flex flex-col gap-1">
            <Heading className="text-h4 font-bold text-primary">
              <a className="hover:underline" href={d.href}>
                {d.title}
                <span className="sr-only"> (PDF)</span>
              </a>
            </Heading>
            {d.summary && <p className="text-muted-foreground">{d.summary}</p>}
            {d.effectiveDate && (
              <p className="text-small text-muted-foreground">
                In effect from{' '}
                <time dateTime={d.effectiveDate}>{formatStoryDate(d.effectiveDate)}</time>
              </p>
            )}
          </div>
        </li>
      ))}
    </ul>
  )
}
