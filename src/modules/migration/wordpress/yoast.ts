// Author: M Azim Abdul Majeed | Assisted-by: Claude Code | Created: 2026-10-04T10:00Z | Version: 1
// The search title and description staff wrote in Yoast on the old site, carried into an item's
// own search fields as its starting text (F-030 slice 2, D-090, AC-041). Only these two texts:
// focus keywords, scores and every other Yoast value stay behind (D-066). A description over the
// limit is cut at a word, as the site cuts any description (src/modules/cms/seo.ts). A title is
// carried only when someone wrote one: Yoast's own pattern ("%%title%% %%page%%") is the default the
// site already gives. A text still holding a Yoast variable, or a title over the limit, is left for
// the content review. Pure: returns codes, never text, for the report (migration-plan.md 7.1).
import { DESCRIPTION_LIMIT, describe } from '../../cms/seo'
import type { WpPackage } from './package'
import { metaValue } from './package'

export const TITLE_LIMIT = 60

export type YoastNote =
  | 'seo-description-carried'
  | 'seo-description-shortened' // over the limit: cut at a word, with an ellipsis
  | 'seo-description-variable' // holds a Yoast variable the site cannot fill: left out
  | 'seo-title-carried'
  | 'seo-title-default' // only Yoast's pattern: the site's own title is the same
  | 'seo-title-variable'
  | 'seo-title-too-long'

export interface CarriedSeo {
  seo?: { metaTitle?: string; metaDescription?: string }
  notes: YoastNote[]
}

const VARIABLE = /%%[a-z0-9_]+%%/i
const clean = (s: string) => s.replace(/\s+/g, ' ').trim()

export function carriedSeo(pkg: WpPackage, postId: number, itemTitle: string): CarriedSeo {
  const notes: YoastNote[] = []
  const seo: NonNullable<CarriedSeo['seo']> = {}

  const description = clean(metaValue(pkg, postId, '_yoast_wpseo_metadesc') ?? '')
  if (description && VARIABLE.test(description)) notes.push('seo-description-variable')
  else if (description) {
    seo.metaDescription = describe(description)!
    notes.push('seo-description-carried')
    if (description.length > DESCRIPTION_LIMIT) notes.push('seo-description-shortened')
  }

  const rawTitle = metaValue(pkg, postId, '_yoast_wpseo_title') ?? ''
  const title = clean(
    rawTitle.replace(/%%page%%/gi, '').replace(/%%title%%/gi, () => clean(itemTitle)),
  )
  if (rawTitle.trim()) {
    if (VARIABLE.test(title)) notes.push('seo-title-variable')
    else if (!title || title === clean(itemTitle)) notes.push('seo-title-default')
    else if (title.length > TITLE_LIMIT) notes.push('seo-title-too-long')
    else {
      seo.metaTitle = title
      notes.push('seo-title-carried')
    }
  }
  return Object.keys(seo).length ? { seo, notes } : { notes }
}
