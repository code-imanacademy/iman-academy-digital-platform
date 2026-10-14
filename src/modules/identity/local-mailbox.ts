// Author: M Azim Abdul Majeed | Assisted-by: Claude Code | Created: 2026-09-24T08:10Z | Version: 2 (2026-09-26T18:30Z: any message, called by the email channel, F-026)
// The mail catcher of local development and tests (environments.md: "Outbound email: captured
// locally, never delivered"). The email channel (src/modules/notify/mailer.ts) calls it in
// capture mode only. Anywhere else it refuses, so a capture can never pass for a delivery.
import { getEnv } from '../system/env'

export interface LocalMessage {
  to: string
  subject: string
  text: string
  /** The link a message carries, such as a set-password link, for tests to follow. */
  link?: string
}

const captured: LocalMessage[] = []

export function sendLocalMessage(message: LocalMessage): void {
  const env = getEnv().IADP_ENV
  if (env !== 'local' && env !== 'test') {
    throw new Error(`Mail is captured only in local development and tests, not in ${env}.`)
  }
  captured.push(message)
  // The console is this machine's mail catcher in local development only.
  if (env === 'local') {
    console.info(`[local mailbox] to ${message.to}: ${message.subject}\n  ${message.link ?? ''}`)
  }
}

/** Messages captured in this process, newest last. For tests and local development. */
export function localMessages(): readonly LocalMessage[] {
  return captured
}
