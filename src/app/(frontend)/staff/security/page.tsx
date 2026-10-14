// Author: M Azim Abdul Majeed | Assisted-by: Claude Code | Created: 2026-09-24T08:50Z | Version: 3 (2026-09-24T12:25Z: reads the staff record, so only privileged roles must enrol)
// Second-factor enrolment and step-up (F-021, AC-026, R-306). A signed-in person whose session has
// not passed the second factor lands here: to enrol an authenticator, or, after Google sign-in, to
// confirm a code. The decision is the same policy the Payload bridge applies.
import type { Metadata } from 'next'
import { headers } from 'next/headers'
import { redirect } from 'next/navigation'

import config from '@payload-config'
import { getPayload } from 'payload'

import { isPrivileged } from '../../../../modules/access/policy'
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

  const payload = await getPayload({ config })
  const found = await payload.find({
    collection: 'users',
    where: { authUserId: { equals: session.user.id } },
    limit: 1,
    depth: 1,
    overrideAccess: true,
  })
  const staff = found.docs[0]
  if (!staff || staff.status !== 'active') redirect('/staff/sign-out')

  const decision = evaluateSession({
    staff: { status: staff.status, privileged: isPrivileged(staff) },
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
