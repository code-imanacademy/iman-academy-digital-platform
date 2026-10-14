// Author: M Azim Abdul Majeed | Assisted-by: Claude Code | Created: 2026-09-28T05:35Z | Version: 2 (2026-10-03T11:50Z: the page number reaches the canonical address, F-030)
// The stories of one category (F-012, R-072, D-082), newest first, 12 to a page (?page=2).
import type { Metadata } from 'next'

import { StoryListing, listingMetadata } from '../../../../../../components/site/StoryListing'

export const dynamic = 'force-dynamic'

type Props = {
  params: Promise<{ slug: string }>
  searchParams: Promise<{ page?: string | string[] }>
}

export async function generateMetadata({ params, searchParams }: Props): Promise<Metadata> {
  return listingMetadata('category', (await params).slug, (await searchParams).page)
}

export default async function Page({ params, searchParams }: Props) {
  return (
    <StoryListing kind="category" slug={(await params).slug} page={(await searchParams).page} />
  )
}
