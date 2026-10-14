// Author: M Azim Abdul Majeed | Assisted-by: Claude Code | Created: 2026-10-14T07:00Z | Version: 1
// AC-011 (R-023, F-008; D-076: run after slice S3): every public template on the site under test,
// scanned in a real browser with axe-core (DP-026), reports no serious or critical violation, and
// every text and control colour pair meets WCAG 2.2 AA contrast (axe's color-contrast rule). The
// addresses are the site's own sitemap plus the home page and a missing address (the 404 page), so
// a newly published template is scanned without editing this file.
import AxeBuilder from '@axe-core/playwright'
import { expect, test, type Page } from '@playwright/test'

const WCAG_TAGS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa']

/** The sitemap's addresses as paths, so they resolve against the base under test. */
async function sitemapPaths(page: Page): Promise<string[]> {
  const res = await page.request.get('/sitemap.xml')
  expect(res.status()).toBe(200)
  const xml = await res.text()
  return [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => new URL(m[1]!).pathname)
}

test('AC-011: no serious or critical violation and AA contrast on every public template', async ({
  page,
}) => {
  const paths = ['/', ...(await sitemapPaths(page)), '/this-address-does-not-exist']
  const failures: string[] = []
  const undecided: string[] = []
  for (const path of paths) {
    const response = await page.goto(path, { waitUntil: 'networkidle' })
    const expected = path === '/this-address-does-not-exist' ? 404 : 200
    if (response?.status() !== expected) {
      failures.push(`${path}: answered ${response?.status()}, expected ${expected}`)
      continue
    }
    const result = await new AxeBuilder({ page }).withTags(WCAG_TAGS).analyze()
    for (const v of result.violations) {
      const blocking =
        v.impact === 'serious' || v.impact === 'critical' || v.id === 'color-contrast'
      if (!blocking) continue
      const where = v.nodes
        .slice(0, 3)
        .map((n) => n.target.join(' '))
        .join(' | ')
      failures.push(`${path}: ${v.id} (${v.impact}, ${v.nodes.length} element(s)): ${where}`)
    }
    // A pair axe cannot decide (text over an image or a gradient) is not a pass: it is listed for
    // a person to check, and the report says so.
    for (const v of result.incomplete.filter((v) => v.id === 'color-contrast'))
      for (const n of v.nodes) undecided.push(`${path}: ${n.target.join(' ')}`)
    console.log(
      `scanned ${path}: ${result.violations.length} violation rule(s), ${result.passes.length} passed`,
    )
  }
  console.log(`AC-011: ${paths.length} addresses scanned, ${failures.length} failure(s)`)
  console.log(`contrast pairs axe could not decide: ${undecided.length}`)
  for (const u of undecided) console.log(`  undecided: ${u}`)
  expect(failures, failures.join('\n')).toEqual([])
})

test('the scan fails on low contrast and an unlabelled field (the check can fail)', async ({
  page,
}) => {
  await page.goto('/', { waitUntil: 'networkidle' })
  await page.evaluate(() => {
    const p = document.createElement('p')
    p.textContent = 'Pale text on white'
    p.style.cssText = 'color:#cccccc;background:#ffffff;font-size:14px'
    const input = document.createElement('input')
    input.type = 'text'
    document.querySelector('main')?.append(p, input)
  })
  const ids = (await new AxeBuilder({ page }).withTags(WCAG_TAGS).analyze()).violations.map(
    (v) => v.id,
  )
  expect(ids).toContain('color-contrast')
  expect(ids).toContain('label')
})
