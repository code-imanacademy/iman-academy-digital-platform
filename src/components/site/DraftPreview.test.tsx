// Author: M Azim Abdul Majeed | Assisted-by: Claude Code | Created: 2026-10-15T11:15Z | Version: 1
// The staff preview strip (A-060): it says whether the version shown is public, names the workflow
// state and links to the page in the admin; it adds no heading to the page's outline (R-068).
import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'

import { DraftPreviewBanner } from './DraftPreview'

describe('the draft preview strip', () => {
  it('marks a draft as not public, with its state and an edit link', () => {
    const html = renderToStaticMarkup(
      <DraftPreviewBanner page={{ id: 59, _status: 'draft', workflowState: 'review' }} />,
    )
    expect(html).toContain('Draft preview: not public')
    expect(html).toContain('Workflow state: In review.')
    expect(html).toContain('href="/admin/collections/pages/59"')
    expect(html).not.toMatch(/<h[1-6]/)
  })

  it('says when the version shown is the published one', () => {
    const html = renderToStaticMarkup(
      <DraftPreviewBanner page={{ id: 1, _status: 'published', workflowState: 'published' }} />,
    )
    expect(html).toContain('Staff view: published')
    expect(html).not.toContain('not public')
  })
})
