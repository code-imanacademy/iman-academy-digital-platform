// Author: M Azim Abdul Majeed | Assisted-by: Claude Code | Created: 2026-09-24T08:45Z | Version: 1
// Staff sign-in (F-021): password with the second-factor challenge, or Google for Workspace staff.
import type { Metadata } from 'next'

import { getEnv } from '../../../../modules/system/env'
import { SignInForm } from './sign-in-form'

export const metadata: Metadata = { title: 'Staff sign-in | Iman Academy' }
export const dynamic = 'force-dynamic'

export default async function SignInPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string }>
}) {
  const { next } = await searchParams
  return <SignInForm googleEnabled={Boolean(getEnv().GOOGLE_CLIENT_ID)} next={next ?? null} />
}
