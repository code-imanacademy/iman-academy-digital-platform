// Author: M Azim Abdul Majeed | Assisted-by: Claude Code | Created: 2026-10-15T11:10Z | Version: 1
// The strip a member of staff sees above a page they preview (A-060): whether this version is
// public, its workflow state, and a link to edit it. Visitors never see it: the page renders it
// only for a previewer (src/modules/cms/preview.ts). Design tokens only (AC-009).
const STATE_LABELS: Record<string, string> = {
  draft: 'Draft',
  review: 'In review',
  approved: 'Approved',
  published: 'Published',
  archived: 'Archived',
}

export function DraftPreviewBanner({
  page,
}: {
  page: { id: number | string; _status?: string | null; workflowState?: string | null }
}) {
  const isPublic = page._status === 'published'
  const state = STATE_LABELS[page.workflowState ?? 'draft'] ?? page.workflowState
  return (
    <aside
      aria-label="Staff preview"
      className={`${isPublic ? 'bg-muted text-foreground' : 'bg-surface-dark text-surface-dark-foreground'} px-4 py-2 text-small`}
    >
      <p className="mx-auto flex max-w-6xl flex-wrap items-center gap-x-4 gap-y-1">
        <strong>{isPublic ? 'Staff view: published' : 'Draft preview: not public'}</strong>
        <span>
          {isPublic
            ? 'Visitors see this version.'
            : 'Visitors do not see this version. Lists on the page show published items only.'}{' '}
          Workflow state: {state}.
        </span>
        <a className="underline" href={`/admin/collections/pages/${page.id}`}>
          Edit in the admin
        </a>
      </p>
    </aside>
  )
}
