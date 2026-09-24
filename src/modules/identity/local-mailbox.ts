// Author: M Azim Abdul Majeed | Assisted-by: Claude Code | Created: 2026-09-24T08:10Z | Version: 1
// Stand-in for outbound email until the email provider is chosen (U-009, D-025). It works only in
// local development and tests (environments.md: "Outbound email: captured locally, never
// delivered"). Anywhere else it refuses, so a missing provider is an error and never a silent loss.
import { getEnv } from '../system/env'

export interface LocalMessage {
  to: string
  subject: string
  link: string
}

const captured: LocalMessage[] = []

export function sendLocalMessage(message: LocalMessage): void {
  const env = getEnv().IADP_ENV
  if (env !== 'local' && env !== 'test') {
    throw new Error(`No email provider is configured for ${env} (U-009); the message was not sent.`)
  }
  captured.push(message)
  // The console is this machine's mail catcher in local development only.
  if (env === 'local')
    console.info(`[local mailbox] to ${message.to}: ${message.subject}\n  ${message.link}`)
}

/** Messages captured in this process, newest last. For tests and local development. */
export function localMessages(): readonly LocalMessage[] {
  return captured
}
