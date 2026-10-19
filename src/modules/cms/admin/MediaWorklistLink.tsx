// Author: M Azim Abdul Majeed | Assisted-by: Claude Code | Created: 2026-10-19T09:00Z | Version: 1
// The menu link to the image-check screen (F-020, SCR-108). Every signed-in person sees it; the
// screen itself says when their roles do not let them edit images.
export function MediaWorklistLink() {
  return (
    <a className="nav__link" href="/admin/media-worklist">
      <span className="nav__link-label">Image checks</span>
    </a>
  )
}
