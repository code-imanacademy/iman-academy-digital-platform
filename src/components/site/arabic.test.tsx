// Author: M Azim Abdul Majeed | Assisted-by: Claude Code | Created: 2026-10-06T19:00Z | Version: 1
// Arabic beside English (F-019, R-079, AC-023; A-057): an Arabic block is marked Arabic and right
// to left in the Arabic face, Qur'anic text in the Qur'anic face (D-059), the English translation
// and reference after it are marked English and left to right, and the page stays English.
import { readFileSync } from 'node:fs'
import path from 'node:path'

import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'

import { Blocks, type PageBlock } from './blocks'

const render = (blocks: PageBlock[]) => renderToStaticMarkup(<Blocks blocks={blocks} />)

describe('AC-023: an Arabic block on an English page', () => {
  const html = render([
    { blockType: 'quote', quote: 'An English quote.' },
    {
      blockType: 'arabicText',
      text: 'بسم الله الرحمن الرحيم',
      kind: 'arabic',
      translation: 'In the name of God, the Most Gracious, the Most Merciful.',
      reference: 'Opening words',
    },
  ])

  it('marks the Arabic as Arabic, right to left, in the Arabic face', () => {
    expect(html).toMatch(/<p lang="ar" dir="rtl" class="font-arabic[^"]*">بسم الله/)
    // Ordinary Arabic is not announced as a quotation.
    expect(html.slice(html.indexOf('lang="ar"') - 12)).not.toMatch(/^<blockquote/)
  })

  it('marks the translation and reference as English, left to right', () => {
    expect(html).toMatch(/<figcaption lang="en" dir="ltr"[^>]*><p[^>]*>In the name of God/)
    expect(html).toContain('Opening words')
  })

  it('leaves the English content unmarked, so it keeps the page language', () => {
    const english = html.slice(0, html.indexOf('lang="ar"'))
    expect(english).toContain('An English quote.')
    expect(english).not.toMatch(/lang=|dir=/)
  })

  it('the page itself is English (the root layout)', () => {
    const layout = readFileSync(path.resolve('src/app/(frontend)/layout.tsx'), 'utf8')
    expect(layout).toContain('<html lang="en">')
  })
})

describe("Qur'anic text (D-059)", () => {
  it("uses the Qur'anic face, never the Arabic text face", () => {
    const html = render([{ blockType: 'arabicText', text: 'الحمد لله رب العالمين', kind: 'quran' }])
    expect(html).toMatch(/<blockquote lang="ar" dir="rtl" class="font-quran[^"]*">/)
    expect(html).not.toContain('font-arabic')
    expect(html).not.toContain('<figcaption')
  })
})

describe('the font tokens', () => {
  it('define the Arabic and Qurʼanic faces in the stylesheet', () => {
    const css = readFileSync(path.resolve('src/app/(frontend)/globals.css'), 'utf8')
    expect(css).toMatch(/--font-arabic: 'IBM Plex Sans Arabic', 'Noto Naskh Arabic', sans-serif;/)
    expect(css).toMatch(/--font-quran: 'Amiri Quran'/)
    expect(css).toContain("@import '@fontsource/amiri-quran/arabic-400.css'")
  })
})
