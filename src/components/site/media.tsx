// Author: M Azim Abdul Majeed | Assisted-by: Claude Code | Created: 2026-10-01T07:40Z | Version: 2 (2026-10-01T10:25Z: the smaller copies by srcset, D-087)
// An image of the media library as the public site shows it (F-020, D-086). Pages and stories are
// read with the public's access, so an image the public may not see arrives as a bare id, and
// renders as nothing: the page never decides, the server already has (R-045, D-047). Design tokens
// only (AC-009). The browser picks the smallest WebP copy that fills the space (D-087); the
// original is only the fallback for an image too small to have copies.

interface SizeDoc {
  filename?: string | null
  width?: number | null
}

/** The fields of a media record the page uses. */
export interface MediaDoc {
  id: number | string
  filename?: string | null
  alt?: string | null
  decorative?: boolean | null
  width?: number | null
  height?: number | null
  sizes?: Record<string, SizeDoc | null | undefined> | null
}

/** The record if the public may see it (it arrived populated), otherwise null. Pure. */
export function visibleMedia(value: unknown): MediaDoc | null {
  if (!value || typeof value !== 'object') return null
  const m = value as MediaDoc
  return typeof m.filename === 'string' && m.filename ? m : null
}

const fileSrc = (filename: string) => `/api/media/file/${encodeURIComponent(filename)}`

/** The file's address on this site, the same for every host (D-023). */
export const mediaSrc = (m: MediaDoc) => fileSrc(m.filename!)

/** Every copy of the image with its width, narrowest first, for srcset. Pure. */
export function mediaCandidates(m: MediaDoc): { src: string; width: number }[] {
  const copies = Object.values(m.sizes ?? {})
    .filter((s): s is SizeDoc => !!s?.filename && !!s.width)
    .map((s) => ({ src: fileSrc(s.filename!), width: s.width! }))
    .sort((a, b) => a.width - b.width)
  return copies
}

/** How wide the image is drawn, for the browser's choice among the copies. */
export const SIZES = {
  content: '(min-width: 840px) 768px, 92vw',
  featured: '(min-width: 1100px) 1024px, 92vw',
  card: '(min-width: 1024px) 33vw, (min-width: 768px) 50vw, 100vw',
  gallery: '(min-width: 1024px) 25vw, (min-width: 768px) 33vw, 50vw',
} as const

export function MediaImage({
  media,
  className,
  decorative = false,
  sizes = SIZES.content,
}: {
  media: MediaDoc
  className?: string
  /** Shown beside text that already says what it is, such as a story card: empty alt. */
  decorative?: boolean
  sizes?: string
}) {
  const copies = mediaCandidates(media)
  // The largest copy is the src for browsers without srcset; the original only without copies.
  const src = copies.length ? copies[copies.length - 1]!.src : mediaSrc(media)
  return (
    // A plain img: the files sit behind an access check, and Next's optimiser would cache them
    // beyond a withdrawal (D-047).
    <img
      src={src}
      srcSet={copies.length ? copies.map((c) => `${c.src} ${c.width}w`).join(', ') : undefined}
      sizes={copies.length ? sizes : undefined}
      alt={decorative || media.decorative ? '' : (media.alt ?? '')}
      width={media.width ?? undefined}
      height={media.height ?? undefined}
      loading="lazy"
      decoding="async"
      className={className}
    />
  )
}
