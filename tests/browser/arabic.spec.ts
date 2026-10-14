// Author: M Azim Abdul Majeed | Assisted-by: Claude Code | Created: 2026-10-14T07:20Z | Version: 1
// AC-023's browser half (F-019, A-057; D-059, D-060), NOT RUN on 2026-10-06 for want of a browser:
// on the site's Arabic test page, ordinary Arabic is drawn right to left in the Arabic face and
// verbatim Qur'anic text in the Qur'anic face, and both faces are actually loaded, not a fallback.
// IADP_ARABIC_PAGE names the page (default the synthetic /verify-0610-arabic on staging).
import { expect, test } from '@playwright/test'

const PAGE = process.env.IADP_ARABIC_PAGE ?? '/verify-0610-arabic'

test("Arabic and Qur'anic text are drawn right to left in their own loaded faces", async ({
  page,
}) => {
  const response = await page.goto(PAGE, { waitUntil: 'networkidle' })
  expect(response?.status()).toBe(200)
  await page.evaluate(() => document.fonts.ready)

  const arabic = page.locator('p[lang="ar"]').first()
  const quran = page.locator('blockquote[lang="ar"]').first()
  await expect(arabic).toBeVisible()
  await expect(quran).toBeVisible()

  for (const [el, face] of [
    [arabic, 'IBM Plex Sans Arabic'],
    [quran, 'Amiri Quran'],
  ] as const) {
    const style = await el.evaluate((e) => {
      const s = getComputedStyle(e)
      return { direction: s.direction, family: s.fontFamily, text: e.textContent ?? '' }
    })
    expect(style.direction).toBe('rtl')
    expect(style.family.split(',')[0]!.replace(/["']/g, '').trim()).toBe(face)
    // A face of that family was fetched and is loaded, so the browser did not fall back. (fonts.check
    // alone would also say yes for a family the page never declares.)
    const loaded = await page.evaluate(
      (f) =>
        [...document.fonts].some(
          (ff) => ff.family.replace(/["']/g, '') === f && ff.status === 'loaded',
        ),
      face,
    )
    expect(loaded, `${face} is not loaded on ${PAGE}`).toBe(true)
  }
})
