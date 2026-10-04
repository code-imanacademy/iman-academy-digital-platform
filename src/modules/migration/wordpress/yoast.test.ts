// Author: M Azim Abdul Majeed | Assisted-by: Claude Code | Created: 2026-10-04T10:00Z | Version: 1
// Unit tests for carrying the old site's Yoast search title and description (F-030 slice 2, D-090,
// AC-041). Synthetic values shaped like the 2026-09-24 package, never its text.
// Tests src/modules/migration/wordpress/yoast.ts.
import { describe, expect, it } from 'vitest'

import { buildPackage } from './package'
import { carriedSeo } from './yoast'

const pkg = (meta: Record<string, string>) =>
  buildPackage(
    {
      wp_posts: [],
      wp_postmeta: Object.entries(meta).map(([meta_key, meta_value], i) => ({
        meta_id: i,
        post_id: 7,
        meta_key,
        meta_value,
      })),
    },
    [],
  )

describe('carriedSeo', () => {
  it('carries a description written in Yoast, with its whitespace collapsed', () => {
    const r = carriedSeo(
      pkg({ _yoast_wpseo_metadesc: '  A synthetic  description\nof the page. ' }),
      7,
      'About',
    )
    expect(r).toEqual({
      seo: { metaDescription: 'A synthetic description of the page.' },
      notes: ['seo-description-carried'],
    })
  })

  it('cuts a description over 160 characters at a word, with an ellipsis', () => {
    const long = Array.from({ length: 60 }, (_, i) => `word${i}`).join(' ')
    const r = carriedSeo(pkg({ _yoast_wpseo_metadesc: long }), 7, 'About')
    expect(r.seo!.metaDescription!.length).toBeLessThanOrEqual(160)
    expect(r.seo!.metaDescription).toMatch(/^word0 word1 .* word\d+…$/)
    expect(r.notes).toEqual(['seo-description-carried', 'seo-description-shortened'])
  })

  it('carries a title someone wrote, and fills its %%title%% with the item title', () => {
    expect(carriedSeo(pkg({ _yoast_wpseo_title: 'Admissions open' }), 7, 'About').seo).toEqual({
      metaTitle: 'Admissions open',
    })
    expect(
      carriedSeo(pkg({ _yoast_wpseo_title: '%%title%%: apply now %%page%%' }), 7, 'Admissions').seo,
    ).toEqual({ metaTitle: 'Admissions: apply now' })
  })

  it("leaves Yoast's own pattern, a variable it cannot fill and a title over 60 characters", () => {
    const notes = (meta: Record<string, string>) => carriedSeo(pkg(meta), 7, 'About')
    expect(notes({ _yoast_wpseo_title: '%%title%% %%page%%' })).toEqual({
      notes: ['seo-title-default'],
    })
    expect(notes({ _yoast_wpseo_title: '%%title%% %%sep%% %%sitename%%' })).toEqual({
      notes: ['seo-title-variable'],
    })
    expect(notes({ _yoast_wpseo_title: 'x'.repeat(61) })).toEqual({
      notes: ['seo-title-too-long'],
    })
    expect(notes({ _yoast_wpseo_metadesc: 'About %%sitename%%' })).toEqual({
      notes: ['seo-description-variable'],
    })
  })

  it('carries nothing, and says nothing, when Yoast holds no text', () => {
    expect(
      carriedSeo(pkg({ _yoast_wpseo_metadesc: '  ', _yoast_wpseo_focuskw: 'x' }), 7, 'A'),
    ).toEqual({ notes: [] })
  })
})
