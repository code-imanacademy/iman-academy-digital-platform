// Author: M Azim Abdul Majeed | Assisted-by: Claude Code | Created: 2026-10-19T09:00Z | Version: 1
// The image-check screen at /admin/media-worklist (F-020, SCR-108, A-061): the admin frame around
// the worklist. Only a signed-in person reaches it; what they see and may change is decided by the
// server (GET /api/media-worklist and the media collection's own access and guard).
import { DefaultTemplate } from '@payloadcms/next/templates'
import { redirect } from 'next/navigation'
import type { AdminViewServerProps } from 'payload'

import { MediaWorklist } from './MediaWorklist'

export function MediaWorklistView({ initPageResult, params, searchParams }: AdminViewServerProps) {
  const { req, locale, permissions, visibleEntities } = initPageResult
  if (!req.user) redirect('/admin/login?redirect=%2Fadmin%2Fmedia-worklist')
  return (
    <DefaultTemplate
      i18n={req.i18n}
      locale={locale}
      params={params}
      payload={req.payload}
      permissions={permissions}
      searchParams={searchParams}
      user={req.user}
      visibleEntities={visibleEntities}
    >
      <div className="gutter--left gutter--right" style={{ paddingBlock: 24 }}>
        <h1 style={{ marginTop: 0 }}>Image checks</h1>
        <p style={{ maxWidth: 720 }}>
          The images that pages, stories, events, profiles, publications and testimonials use and
          the public does not see yet, most important first. An image goes public by itself once it
          has alternative text (or is decorative) and a publisher has answered &ldquo;Shows a
          student&rdquo;; a student image also needs a consent reference.
        </p>
        <MediaWorklist />
      </div>
    </DefaultTemplate>
  )
}
