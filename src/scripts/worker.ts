// Author: M Azim Abdul Majeed | Assisted-by: Claude Code | Created: 2026-09-26T18:30Z | Version: 1
// pnpm worker
// The worker process (D-026 role worker, F-026): every 30 seconds it sends the outbox messages
// that are due and records each attempt. One worker per database; the web process never sends the
// outbox. It logs counts only, never an address or message text. A plain loop for Milestone 1;
// Payload's jobs queue can take over with scheduled publishing (F-025), which needs it anyway.
import config from '@payload-config'
import { getPayload } from 'payload'

import { deliverDue } from '../modules/notify/outbox'

const INTERVAL_MS = 30_000
const payload = await getPayload({ config })
let stopping = false
for (const signal of ['SIGINT', 'SIGTERM'] as const) process.on(signal, () => (stopping = true))

payload.logger.info('worker: started; sending the outbox every 30 seconds')
while (!stopping) {
  try {
    const counts = await deliverDue(payload)
    const total = Object.values(counts).reduce((a, b) => a + b, 0)
    if (total > 0) payload.logger.info(`worker: outbox ${JSON.stringify(counts)}`)
  } catch (error) {
    // A failed round is logged by class and retried next round; no message is lost.
    payload.logger.error(`worker: outbox round failed (${(error as Error).name})`)
  }
  for (let waited = 0; waited < INTERVAL_MS && !stopping; waited += 1000) {
    await new Promise((r) => setTimeout(r, 1000))
  }
}
payload.logger.info('worker: stopped')
await payload.destroy()
process.exit(0)
