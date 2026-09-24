// Author: M Azim Abdul Majeed | Assisted-by: Claude Code | Created: 2026-09-24T08:50Z | Version: 2 (2026-09-24T10:30Z: safeRedirectPath, RV-2)
// Second-factor enrolment and step-up (F-021, AC-026, R-306). A signed-in person whose session has
// not passed the second factor lands here: to enrol an authenticator, or, after Google sign-in, to
// confirm a code. The decision is the same policy the Payload bridge applies.
import type { Metadata } from 'next'
import { headers } from 'next/headers'
import { redirect } from 'next/navigation'

import { getAuth } from '../../../../modules/identity/auth'
import { evaluateSession, safeRedirectPath } from '../../../../modules/identity/policy'
import { SecurityForm } from './security-form'

export const metadata: Metadata = { title: 'Sign-in security | Iman Academy' }
export const dynamic = 'force-dynamic'

export default async function SecurityPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string }>
}) {
  const { next } = await searchParams
  const destination = safeRedirectPath(next)
  const session = await getAuth().api.getSession({ headers: await headers() })
  if (!session) redirect(`/staff/sign-in?next=${encodeURIComponent(destination)}`)

  // The staff record decides suspension; here only the second-factor state matters, so an active
  // account is assumed and the Payload bridge still checks the real record on every request.
  const decision = evaluateSession({
    staff: { status: 'active' },
    authUser: session.user,
    session: session.session,
    now: new Date(),
  })
  if (decision.allowed) redirect(destination)

  const mode =
    !decision.allowed && decision.reason === 'second-factor-enrolment-required'
      ? 'enrol'
      : 'step-up'
  return <SecurityForm mode={mode} email={session.user.email} next={destination} />
}
