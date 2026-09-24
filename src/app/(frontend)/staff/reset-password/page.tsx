// Author: M Azim Abdul Majeed | Assisted-by: Claude Code | Created: 2026-09-24T08:50Z | Version: 1
// Set or reset a staff password (R-298): request an expiring single-use link, or, arriving from
// that link, choose the new password. The answer to a request never says whether the address has
// an account.
'use client'

import { useRouter, useSearchParams } from 'next/navigation'
import { Suspense, useState, type FormEvent } from 'react'

import { authClient, errorMessage } from '../../../../modules/identity/client'
import { Alert, Button, Field, Panel } from '../ui'

function ResetPassword() {
  const router = useRouter()
  const token = useSearchParams().get('token')
  const [error, setError] = useState<string | null>(null)
  const [sent, setSent] = useState(false)
  const [busy, setBusy] = useState(false)

  async function onRequest(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setBusy(true)
    await authClient.requestPasswordReset({
      email: String(new FormData(event.currentTarget).get('email')),
      redirectTo: '/staff/reset-password',
    })
    setBusy(false)
    setSent(true)
  }

  async function onReset(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const form = new FormData(event.currentTarget)
    const newPassword = String(form.get('password'))
    if (newPassword !== String(form.get('confirm'))) return setError('The two passwords differ.')
    setBusy(true)
    setError(null)
    const { error } = await authClient.resetPassword({ newPassword, token: token! })
    setBusy(false)
    if (error) return setError(errorMessage(error))
    router.push('/staff/sign-in')
  }

  if (token) {
    return (
      <Panel title="Choose your password">
        <form onSubmit={onReset} className="flex flex-col gap-4">
          <Field
            label="New password (at least 12 characters)"
            name="password"
            type="password"
            autoComplete="new-password"
            minLength={12}
            required
          />
          <Field
            label="New password again"
            name="confirm"
            type="password"
            autoComplete="new-password"
            minLength={12}
            required
          />
          {error && <Alert>{error}</Alert>}
          <Button type="submit" disabled={busy}>
            Save password
          </Button>
        </form>
      </Panel>
    )
  }

  return (
    <Panel title="Reset your password">
      {sent ? (
        <p role="status">
          If the address belongs to a staff account, a link is on its way. It works once and expires
          in an hour.
        </p>
      ) : (
        <form onSubmit={onRequest} className="flex flex-col gap-4">
          <Field label="Email" name="email" type="email" autoComplete="username" required />
          <Button type="submit" disabled={busy}>
            Send the link
          </Button>
        </form>
      )}
    </Panel>
  )
}

export default function ResetPasswordPage() {
  return (
    <Suspense>
      <ResetPassword />
    </Suspense>
  )
}
