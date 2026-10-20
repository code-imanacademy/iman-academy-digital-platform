// Author: M Azim Abdul Majeed | Assisted-by: Claude Code | Created: 2026-10-20T09:00Z | Version: 1
// The legal and policy pages (F-035, D-095, SCR-023, A-065): which drafts become which pages, and
// how a draft's Markdown becomes a page's text. The drafts carry a fenced header and (P1) markers
// pointing the reviewer at the facts table of engineering/content/policies/README.md; both are
// left out of the page. The "[TO CONFIRM ...]" markers stay, so nothing unsettled reads as settled.

export const POLICIES = [
  { file: 'privacy-policy.md', slug: 'en/legal/privacy' },
  { file: 'terms-of-use.md', slug: 'en/legal/terms' },
  { file: 'cookie-policy.md', slug: 'en/legal/cookies' },
] as const

/** The page title and the body Markdown of one draft, without its header or review markers. Pure. */
export function policyParts(markdown: string): { title: string; body: string } {
  const text = markdown.replace(/\r\n/g, '\n')
  const title = /^# (.+)$/m.exec(text)?.[1]?.trim() ?? 'Policy'
  const body = text
    .replace(/^# .+\n/m, '')
    .replace(/^```[\s\S]*?^```\n?/m, '')
    .replace(/ ?\(P\d+(?:(?:, | to | and )P\d+)*\)/g, '')
    .trim()
  return { title, body }
}
