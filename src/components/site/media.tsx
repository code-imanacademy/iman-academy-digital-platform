// Author: M Azim Abdul Majeed | Assisted-by: Claude Code | Created: 2026-10-01T07:40Z | Version: 1
// An image of the media library as the public site shows it (F-020, D-086). Pages and stories are
// read with the public's access, so an image the public may not see arrives as a bare id, and
// renders as nothing: the page never decides, the server already has (R-045, D-047). Design tokens
// only (AC-009). Originals are served unresized until F-006 brings the CDN and its sizes.

/** The fields of a media record the page uses. */
export interface MediaDoc {
  id: number | string
  filename?: string | null
  alt?: string | null
  decorative?: boolean | null
  width?: number | null
  height?: number | null
}

/** The record if the public may see it (it arrived populated), otherwise null. Pure. */
export function visibleMedia(value: unknown): MediaDoc | null {
  if (!value || typeof value !== 'object') return null
  const m = value as MediaDoc
  return typeof m.filename === 'string' && m.filename ? m : null
}

/** The file's address on this site, the same for every host (D-023). */
export const mediaSrc = (m: MediaDoc) => `/api/media/file/${encodeURIComponent(m.filename!)}`

export function MediaImage({
  media,
  className,
  decorative = false,
}: {
  media: MediaDoc
  className?: string
  /** Shown beside text that already says what it is, such as a story card: empty alt. */
  decorative?: boolean
}) {
  return (
    // A plain img: the files are originals behind an access check, and Next's optimiser would
    // cache them beyond a withdrawal (D-047). Sizes come with F-006.
    <img
      src={mediaSrc(media)}
      alt={decorative || media.decorative ? '' : (media.alt ?? '')}
      width={media.width ?? undefined}
      height={media.height ?? undefined}
      loading="lazy"
      decoding="async"
      className={className}
    />
  )
}
