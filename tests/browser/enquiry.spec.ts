// Author: M Azim Abdul Majeed | Assisted-by: Claude Code | Created: 2026-10-14T07:40Z | Version: 1
// AC-038's browser half (F-028, D-092), NOT RUN on 2026-10-05 for want of a browser: a visitor fills
// in the contact form in a real browser, an empty required field is refused at its field, and a
// complete submission shows the confirmation in place, announced as a status. The submission is
// synthetic (R-041); staging sends its notification only to the allow-listed test mailbox (D-081).
// IADP_FORM_PAGE names the page (default the synthetic /verify-0510-contact on staging).
import { expect, test } from '@playwright/test'

const PAGE = process.env.IADP_FORM_PAGE ?? '/verify-0510-contact'

test('a visitor sends the contact form and sees the confirmation', async ({ page }, info) => {
  // One real submission per run is enough; the phone project only checks the refusal.
  const response = await page.goto(PAGE, { waitUntil: 'networkidle' })
  expect(response?.status()).toBe(200)
  const form = page.locator('form[aria-labelledby]').first()

  await form.getByRole('button', { name: 'Send' }).click()
  await expect(form.getByLabel('Your name')).toHaveAttribute('aria-invalid', 'true')

  if (info.project.name !== 'desktop') return
  await form.getByLabel('Your name').fill('Synthetic Visitor')
  await form.getByLabel('Email').fill('browser-check@example.test')
  await form.getByLabel('Subject').fill('Browser check (synthetic)')
  await form.getByLabel('Message').fill('A synthetic message sent by the AC-038 browser check.')
  // A person takes longer than the bot trap's minimum (MIN_FILL_MS, 3 seconds from the page's render);
  // a faster send is answered with the same confirmation and stored nowhere (D-092), which would make
  // this check pass without testing anything. The stored row is confirmed in the verification report.
  await page.waitForTimeout(3_500)
  await form.getByRole('button', { name: 'Send' }).click()
  const status = page.getByRole('status')
  await expect(status).toBeVisible({ timeout: 15_000 })
  await expect(status).not.toBeEmpty()
  console.log(`confirmation shown: ${(await status.innerText()).slice(0, 200)}`)
})
