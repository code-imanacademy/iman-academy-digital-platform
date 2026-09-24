// Author: M Azim Abdul Majeed | Assisted-by: Claude Code | Created: 2026-09-24T08:45Z | Version: 1
// Plain building blocks for the staff sign-in screens. The Academy components replace them in
// F-008; until then they only need to be clear and accessible.
import type { ComponentProps, ReactNode } from 'react'

export function Panel({ title, children }: { title: string; children: ReactNode }) {
  return (
    <main className="mx-auto flex min-h-screen max-w-sm flex-col justify-center gap-6 p-6">
      <h1 className="text-2xl font-semibold">{title}</h1>
      {children}
    </main>
  )
}

export function Field({ label, ...input }: { label: string } & ComponentProps<'input'>) {
  return (
    <label className="flex flex-col gap-1 text-sm font-medium">
      {label}
      <input
        className="rounded border border-gray-400 px-3 py-2 text-base font-normal focus:outline-2 focus:outline-offset-2 focus:outline-purple-700"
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
      ? 'bg-purple-800 text-white hover:bg-purple-900'
      : 'border border-gray-400 bg-white text-gray-900 hover:bg-gray-100'
  return (
    <button
      className={`rounded px-4 py-2 font-medium disabled:opacity-60 focus:outline-2 focus:outline-offset-2 focus:outline-purple-700 ${look}`}
      {...props}
    />
  )
}

export function Alert({ children }: { children: ReactNode }) {
  return (
    <p
      role="alert"
      className="rounded border border-red-700 bg-red-50 px-3 py-2 text-sm text-red-900"
    >
      {children}
    </p>
  )
}
