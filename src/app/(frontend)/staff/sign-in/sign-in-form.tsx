// Author: M Azim Abdul Majeed | Assisted-by: Claude Code | Created: 2026-09-24T08:45Z | Version: 1
'use client'

import { useRouter } from 'next/navigation'
import { useState, type FormEvent } from 'react'

import { authClient, errorMessage, safeNext } from '../../../../modules/identity/client'
import { Alert, Button, Field, Panel } from '../ui'

type Step = 'password' | 'code' | 'backup'

export function SignInForm({
  googleEnabled,
  next,
}: {
  googleEnabled: boolean
  next: string | null
}) {
  const router = useRouter()
  const [step, setStep] = useState<Step>('password')
  const [error, setError] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)
  const destination = safeNext(next)

  async function run(action: () => Promise<void>) {
    setBusy(true)
    setError(null)
    try {
      await action()
    } finally {
      setBusy(false)
    }
  }

  function onPassword(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const form = new FormData(event.currentTarget)
    void run(async () => {
      const { data, error } = await authClient.signIn.email({
        email: String(form.get('email')),
        password: String(form.get('password')),
      })
      if (error) return setError(errorMessage(error))
      if (data && 'twoFactorRedirect' in data && data.twoFactorRedirect) return setStep('code')
      // Signed in without a second factor yet: enrolment comes before any staff access.
      router.push(`/staff/security?next=${encodeURIComponent(destination)}`)
    })
  }

  function onCode(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const code = String(new FormData(event.currentTarget).get('code')).trim()
    void run(async () => {
      const { error } =
        step === 'code'
          ? await authClient.twoFactor.verifyTotp({ code })
          : await authClient.twoFactor.verifyBackupCode({ code })
      if (error) return setError(errorMessage(error))
      router.push(destination)
    })
  }

  if (step !== 'password') {
    return (
      <Panel title="Second factor">
        <form onSubmit={onCode} className="flex flex-col gap-4">
          <Field
            label={step === 'code' ? 'Code from your authenticator app' : 'Backup code'}
            name="code"
            autoComplete="one-time-code"
            inputMode={step === 'code' ? 'numeric' : 'text'}
            required
            autoFocus
          />
          {error && <Alert>{error}</Alert>}
          <Button type="submit" disabled={busy}>
            Verify
          </Button>
        </form>
        <Button variant="secondary" onClick={() => setStep(step === 'code' ? 'backup' : 'code')}>
          {step === 'code' ? 'Use a backup code instead' : 'Use the authenticator app instead'}
        </Button>
      </Panel>
    )
  }

  return (
    <Panel title="Staff sign-in">
      {googleEnabled && (
        <Button
          variant="secondary"
          disabled={busy}
          onClick={() =>
            run(async () => {
              const { error } = await authClient.signIn.social({
                provider: 'google',
                callbackURL: `/staff/security?next=${encodeURIComponent(destination)}`,
                errorCallbackURL: '/staff/sign-in',
              })
              if (error) setError(errorMessage(error))
            })
          }
        >
          Sign in with Academy Google
        </Button>
      )}
      <form onSubmit={onPassword} className="flex flex-col gap-4">
        <Field label="Email" name="email" type="email" autoComplete="username" required />
        <Field
          label="Password"
          name="password"
          type="password"
          autoComplete="current-password"
          required
        />
        {error && <Alert>{error}</Alert>}
        <Button type="submit" disabled={busy}>
          Sign in
        </Button>
      </form>
      <p className="text-small text-muted-foreground">
        <a className="text-secondary underline" href="/staff/reset-password">
          Forgotten your password?
        </a>{' '}
        Lost your second factor? Ask a system administrator.
      </p>
    </Panel>
  )
}
