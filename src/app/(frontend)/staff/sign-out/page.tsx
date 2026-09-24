// Author: M Azim Abdul Majeed | Assisted-by: Claude Code | Created: 2026-09-24T08:50Z | Version: 1
// Ends the Better Auth session. Payload's own logout only clears Payload's cookie, so the admin
// panel's logout is sent here (src/proxy.ts).
'use client'

import { useRouter } from 'next/navigation'
import { useEffect } from 'react'

import { authClient } from '../../../../modules/identity/client'
import { Panel } from '../ui'

export default function SignOutPage() {
  const router = useRouter()
  useEffect(() => {
    void authClient.signOut().finally(() => router.replace('/staff/sign-in'))
  }, [router])
  return (
    <Panel title="Signing out">
      <p role="status">Signing you out…</p>
    </Panel>
  )
}
