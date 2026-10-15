// Author: M Azim Abdul Majeed | Assisted-by: Claude Code | Created: 2026-09-26T10:00Z | Version: 1
// The neutral structured form the WordPress reader produces (F-032 slice A, D-073). It is not yet a
// Payload shape: the loader (a later slice) maps it onto the content types. Builder markup, inline
// style and raw HTML never reach it (migration-plan.md section 7.5, AC-044).

export interface Inline {
  text: string
  bold?: true
  italic?: true
  /** Only http(s), mailto:, tel: and site-relative links survive (html.ts safeHref). */
  href?: string
}

/** An image as the source names it: by WordPress attachment id, or by a path under wp-content. */
export type ImageRef = { attachmentId: number } | { path: string }

export type Block =
  | { kind: 'heading'; level: 2 | 3 | 4; lang?: 'ar'; children: Inline[] }
  | { kind: 'paragraph'; lang?: 'ar'; children: Inline[] }
  | { kind: 'list'; ordered: boolean; items: Inline[][] }
  | { kind: 'quote'; children: Inline[] }
  | { kind: 'image'; image: ImageRef; alt?: string }
  | { kind: 'gallery'; images: ImageRef[] }
  | { kind: 'video'; provider: 'youtube' | 'vimeo'; videoId: string }
  /** An Instagram post or reel, shown as a link card, never embedded (D-096). */
  | { kind: 'instagram'; url: string }
  | { kind: 'button'; label: string; href?: string }
  | { kind: 'accordion'; items: { title: string; body: Block[] }[] }

/**
 * Why an item needs a person's attention. Codes only, never content: the report and any log carry
 * these with WordPress ids (migration-plan.md section 7.1). `detail` is a builder element or
 * shortcode name, never text from the page.
 */
export type FlagCode =
  | 'raw-content' // a builder raw-HTML element: its text is kept through the allow-list, layout is lost
  | 'map-embed'
  | 'dynamic-content' // a builder placeholder resolved at render time, such as {{dc:...}}
  | 'unknown-element'
  | 'unknown-shortcode'
  | 'iframe-removed' // an iframe that is not a YouTube or Vimeo embed
  | 'script-removed'
  | 'unresolved-image' // an image the package does not hold
  | 'unsupported-video' // a video embed that is not YouTube or Vimeo
  | 'demo-text' // theme demo text still on the page (audit-2026-09-23 section 5.4, U-005 item 1)
  | 'button-without-link'
  | 'flattened-list' // a nested list or an image inside a list: the flat block model reshaped it
  | 'empty-body'

export interface Flag {
  code: FlagCode
  detail?: string
}

/** Collects flags and counters while one item is read. */
export class ReadContext {
  readonly flags: Flag[] = []
  hiddenElements = 0
  responsiveDuplicates = 0
  /** Images used only as a background: needed as files, not as content blocks. */
  readonly backgroundImages: ImageRef[] = []

  flag(code: FlagCode, detail?: string): void {
    if (!this.flags.some((f) => f.code === code && f.detail === detail)) {
      this.flags.push(detail === undefined ? { code } : { code, detail })
    }
  }
}
