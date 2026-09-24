// Author: M Azim Abdul Majeed | Assisted-by: Claude Code | Created: 2026-09-24T08:50Z | Version: 1
'use client'

import { useRouter } from 'next/navigation'
import { useState, type FormEvent } from 'react'

import { authClient, errorMessage } from '../../../../modules/identity/client'
import { Alert, Button, Field, Panel } from '../ui'

interface Enrolment {
  uri: string
  secret: string
  backupCodes: string[]
}

export function SecurityForm({
  mode,
  email,
  next,
}: {
  mode: 'enrol' | 'step-up'
  email: string
  next: string
}) {
  const router = useRouter()
  const [enrolment, setEnrolment] = useState<Enrolment | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)

  async function run(action: () => Promise<void>) {
    setBusy(true)
    setError(null)
    try {
      await action()
    } finally {
      setBusy(false)
    }
  }

  function onStart(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const password = String(new FormData(event.currentTarget).get('password') ?? '')
    void run(async () => {
      const { data, error } = await authClient.twoFactor.enable(password ? { password } : {})
      if (error || !data || !('totpURI' in data)) return setError(errorMessage(error))
      const secret = new URL(data.totpURI).searchParams.get('secret') ?? ''
      setEnrolment({ uri: data.totpURI, secret, backupCodes: data.backupCodes })
    })
  }

  function onCode(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const code = String(new FormData(event.currentTarget).get('code')).trim()
    void run(async () => {
      const { error } = await authClient.twoFactor.verifyTotp({ code })
      if (error) return setError(errorMessage(error))
      router.push(next)
      router.refresh()
    })
  }

  const signOut = (
    <Button variant="secondary" onClick={() => router.push('/staff/sign-out')}>
      Sign out
    </Button>
  )

  if (mode === 'step-up') {
    return (
      <Panel title="Confirm it is you">
        <p>Enter the code from your authenticator app to continue as {email}.</p>
        <form onSubmit={onCode} className="flex flex-col gap-4">
          <Field
            label="Code"
            name="code"
            autoComplete="one-time-code"
            inputMode="numeric"
            required
            autoFocus
          />
          {error && <Alert>{error}</Alert>}
          <Button type="submit" disabled={busy}>
            Continue
          </Button>
        </form>
        {signOut}
      </Panel>
    )
  }

  if (!enrolment) {
    return (
      <Panel title="Set up your second factor">
        <p>
          Staff access needs a second factor: a code from an authenticator app on your phone. Enter
          your password to begin. If you sign in with Google, leave it empty.
        </p>
        <form onSubmit={onStart} className="flex flex-col gap-4">
          <Field label="Password" name="password" type="password" autoComplete="current-password" />
          {error && <Alert>{error}</Alert>}
          <Button type="submit" disabled={busy}>
            Begin
          </Button>
        </form>
        {signOut}
      </Panel>
    )
  }

  return (
    <Panel title="Add the Academy to your authenticator app">
      <ol className="flex list-decimal flex-col gap-3 pl-5">
        <li>
          In your authenticator app, add an account by entering this setup key:
          <code className="mt-1 block break-all rounded-sm bg-muted p-2 font-mono text-small">
            {enrolment.secret}
          </code>
          <a className="text-small text-secondary underline" href={enrolment.uri}>
            Or open it in the app on this device
          </a>
        </li>
        <li>
          Keep these backup codes somewhere safe. Each works once if you lose your phone.
          <ul className="mt-1 grid grid-cols-2 gap-1 rounded-sm bg-muted p-2 font-mono text-small">
            {enrolment.backupCodes.map((code) => (
              <li key={code}>{code}</li>
            ))}
          </ul>
        </li>
        <li>Enter the code the app now shows.</li>
      </ol>
      <form onSubmit={onCode} className="flex flex-col gap-4">
        <Field label="Code" name="code" autoComplete="one-time-code" inputMode="numeric" required />
        {error && <Alert>{error}</Alert>}
        <Button type="submit" disabled={busy}>
          Confirm and continue
        </Button>
      </form>
    </Panel>
  )
}
