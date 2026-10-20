// Author: M Azim Abdul Majeed | Assisted-by: Claude Code | Created: 2026-10-20T09:10Z | Version: 1
// The legal pages' text (F-035, D-095, A-065): the real drafts lose their header and review
// markers and keep every "[TO CONFIRM ...]" marker. Tests src/modules/cms/legal.ts.
import { readFileSync } from 'node:fs'
import path from 'node:path'

import { describe, expect, it } from 'vitest'

import { POLICIES, policyParts } from './legal'

const draft = (file: string) =>
  readFileSync(path.resolve('engineering/content/policies', file), 'utf8')

describe('policyParts', () => {
  it('takes the title from the heading and drops the header and the review markers', () => {
    const { title, body } = policyParts(
      '# Cookie policy\r\n\r\n```\r\ndraft: 0.1\r\n```\r\n\r\nNo cookies (P7). Nothing else (P9, P10). Or (P1 to P14).\r\n',
    )
    expect(title).toBe('Cookie policy')
    expect(body).toBe('No cookies. Nothing else. Or.')
  })

  it('keeps every marker still to confirm, in every real draft', () => {
    for (const { file } of POLICIES) {
      const source = draft(file)
      const { title, body } = policyParts(source)
      expect(title).not.toBe('Policy')
      expect(body).not.toMatch(/\(P\d+/)
      expect(body).not.toContain('```')
      expect(body.match(/\[TO CONFIRM/g)?.length ?? 0).toBe(
        source.match(/\[TO CONFIRM/g)?.length ?? 0,
      )
    }
  })

  it('puts each policy at its SCR-023 address', () => {
    expect(POLICIES.map((p) => p.slug)).toEqual([
      'en/legal/privacy',
      'en/legal/terms',
      'en/legal/cookies',
    ])
  })
})
