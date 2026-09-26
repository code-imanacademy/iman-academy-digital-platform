// Author: M Azim Abdul Majeed | Assisted-by: Claude Code | Created: 2026-09-26T18:30Z | Version: 1
// Integration tests of the outbox against the test database (F-026; D-025, MG-008, R-052, R-054,
// D-049). Delivery uses a stand-in channel, so nothing is sent anywhere. Synthetic data (R-041).
import { randomUUID } from 'node:crypto'

import { createLocalReq, getPayload, type Payload } from 'payload'
import { afterAll, beforeAll, describe, expect, it } from 'vitest'

import type { SendResult } from '../../src/modules/notify/mailer'

let payload: Payload
let outbox: typeof import('../../src/modules/notify/outbox')

beforeAll(async () => {
  const { default: config } = await import('@payload-config')
  payload = await getPayload({ config })
  outbox = await import('../../src/modules/notify/outbox')
})

afterAll(async () => {
  await payload?.destroy()
})

async function enqueue(key = `test:${randomUUID()}`) {
  const req = await createLocalReq({}, payload)
  await outbox.enqueueEmail(req, {
    to: `staff-${randomUUID().slice(0, 8)}@example.test`,
    template: 'identity.set-password',
    data: { link: 'https://example.test/not-a-real-link' },
    idempotencyKey: key,
  })
  const found = await payload.find({
    collection: 'outbox-messages',
    where: { idempotencyKey: { equals: key } },
    overrideAccess: true,
  })
  return found.docs
}

const attemptsOf = async (id: number | string) =>
  (
    await payload.find({
      collection: 'outbox-attempts',
      where: { message: { equals: id } },
      sort: 'attempt',
      overrideAccess: true,
    })
  ).docs

/** A channel that answers the same for every message this test enqueued, and sends for others. */
const channel =
  (mine: Set<string>, answer: SendResult) =>
  async (m: { to: string }): Promise<SendResult> =>
    mine.has(m.to) ? answer : { outcome: 'sent' }

describe('outbox', () => {
  it('stores one message per idempotency key', async () => {
    const key = `test:${randomUUID()}`
    await enqueue(key)
    expect(await enqueue(key)).toHaveLength(1)
  })

  it('keeps no message when the transaction that raised it rolls back (R-054)', async () => {
    const key = `test:${randomUUID()}`
    const req = await createLocalReq({}, payload)
    const tx = await payload.db.beginTransaction()
    req.transactionID = tx!
    await outbox.enqueueEmail(req, {
      to: 'rolled-back@example.test',
      template: 'identity.set-password',
      data: { link: 'https://example.test/x' },
      idempotencyKey: key,
    })
    await payload.db.rollbackTransaction(tx!)
    const found = await payload.find({
      collection: 'outbox-messages',
      where: { idempotencyKey: { equals: key } },
      overrideAccess: true,
    })
    expect(found.docs).toHaveLength(0)
  })

  it('sends a due message once and records the attempt', async () => {
    const [message] = await enqueue()
    const sent: string[] = []
    await outbox.deliverDue(payload, {
      send: async (m) => {
        sent.push(m.to)
        return { outcome: 'sent' }
      },
      limit: 500,
    })
    expect(sent.filter((to) => to === message!.recipient)).toHaveLength(1)
    expect((await attemptsOf(message!.id)).map((a) => a.outcome)).toEqual(['sent'])
    await outbox.deliverDue(payload, { send: async () => ({ outcome: 'sent' }), limit: 500 })
    expect(await attemptsOf(message!.id)).toHaveLength(1)
  })

  it('retries on the schedule and dead-letters after the last attempt, visibly (R-052)', async () => {
    const [message] = await enqueue()
    const mine = new Set([message!.recipient])
    const failing = channel(mine, { outcome: 'failed', retryable: true, errorClass: 'network-x' })
    let now = new Date()
    for (let i = 0; i < outbox.MAX_ATTEMPTS; i++) {
      await outbox.deliverDue(payload, { send: failing, now, limit: 500 })
      now = new Date(now.getTime() + 7 * 60 * 60_000)
    }
    // A round before the next attempt is due does nothing.
    const outcomes = (await attemptsOf(message!.id)).map((a) => a.outcome)
    expect(outcomes).toHaveLength(outbox.MAX_ATTEMPTS)
    expect(outcomes.at(-1)).toBe('dead-lettered')
    expect(outcomes.slice(0, -1).every((o) => o === 'retry')).toBe(true)
  })

  it('waits for the retry time before trying again', async () => {
    const [message] = await enqueue()
    const mine = new Set([message!.recipient])
    const failing = channel(mine, { outcome: 'failed', retryable: true, errorClass: 'network-x' })
    const now = new Date()
    await outbox.deliverDue(payload, { send: failing, now, limit: 500 })
    await outbox.deliverDue(payload, {
      send: failing,
      now: new Date(now.getTime() + 30_000),
      limit: 500,
    })
    expect(await attemptsOf(message!.id)).toHaveLength(1)
  })

  it('records a block by the staging allowlist as final', async () => {
    const [message] = await enqueue()
    const mine = new Set([message!.recipient])
    await outbox.deliverDue(payload, {
      send: channel(mine, { outcome: 'blocked', reason: 'not-on-allowlist' }),
      limit: 500,
    })
    await outbox.deliverDue(payload, { send: async () => ({ outcome: 'sent' }), limit: 500 })
    expect((await attemptsOf(message!.id)).map((a) => a.outcome)).toEqual(['blocked'])
  })

  it('keeps both tables append-only in the database (D-049)', async () => {
    const pool = (payload.db as unknown as { pool: { query: (sql: string) => Promise<unknown> } })
      .pool
    for (const table of ['outbox_messages', 'outbox_attempts']) {
      await expect(pool.query(`UPDATE ${table} SET id = id`)).rejects.toThrow(/append-only/)
      await expect(pool.query(`DELETE FROM ${table}`)).rejects.toThrow(/append-only/)
    }
  })
})
