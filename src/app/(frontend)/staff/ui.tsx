// Author: M Azim Abdul Majeed | Assisted-by: Claude Code | Created: 2026-09-24T08:45Z | Version: 1
// Plain building blocks for the staff sign-in screens. The Academy components replace them in
// F-008; until then they only need to be clear and accessible.
import type { ComponentProps, ReactNode } from 'react'

export function Panel({ title, children }: { title: string; children: ReactNode }) {
  return (
    <main className="mx-auto flex min-h-screen max-w-sm flex-col justify-center gap-6 p-6">
      <h1 className="text-h2 font-semibold">{title}</h1>
      {children}
    </main>
  )
}

export function Field({ label, ...input }: { label: string } & ComponentProps<'input'>) {
  return (
    <label className="flex flex-col gap-1 text-small font-medium">
      {label}
      <input
        className="rounded-sm border border-border px-3 py-2 text-body font-normal focus:outline-2 focus:outline-offset-2 focus:outline-ring"
        {...input}
      />
    </label>
  )
}

export function Button({
  variant = 'primary',
  ...props
}: { variant?: 'primary' | 'secondary' } & ComponentProps<'button'>) {
  const look =
    variant === 'primary'
      ? 'bg-primary text-primary-foreground hover:bg-surface-dark'
      : 'border border-border bg-background text-foreground hover:bg-muted'
  return (
    <button
      className={`rounded-sm px-4 py-2 font-medium disabled:opacity-60 focus:outline-2 focus:outline-offset-2 focus:outline-ring ${look}`}
      {...props}
    />
  )
}

export function Alert({ children }: { children: ReactNode }) {
  return (
    <p
      role="alert"
      className="rounded-sm border border-destructive bg-muted px-3 py-2 text-small text-destructive"
    >
      {children}
    </p>
  )
}
