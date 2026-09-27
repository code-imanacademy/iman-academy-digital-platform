// Author: M Azim Abdul Majeed | Assisted-by: Claude Code | Created: 2026-09-27T13:10Z | Version: 1
// The one rule for links a person stores (F-010, F-009): a path on this site or an https address;
// never javascript:, data: or another scheme. Kept apart from blocks.ts, which carries the editor
// configuration, so browser components can use it without loading server code.

/** A link is a path on this site or an https address; never javascript:, data: or another scheme. */
export function isSafeHref(value: unknown): value is string {
  if (typeof value !== 'string' || !value) return false
  if (/^\/(?![/\\])[^\s\\]*$/.test(value)) return true
  try {
    return new URL(value).protocol === 'https:'
  } catch {
    return false
  }
}
