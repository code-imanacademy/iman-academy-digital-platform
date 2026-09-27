// Author: M Azim Abdul Majeed | Assisted-by: Claude Code | Created: 2026-09-27T09:45Z | Version: 1
// Unit tests of the pure parts of scheduled publishing (F-025, R-052, D-038): which step a schedule
// takes, which state a take-down step starts from, and what a failed run means.
import { APIError } from 'payload'
import { describe, expect, it } from 'vitest'

import { DEFAULT_EDITORIAL_WORKFLOW as def } from './engine'
import { SCHEDULE_MAX_ATTEMPTS, decideRunFailure, transitionFor } from './schedule'
import { stateForStep } from './service'

describe('transitionFor', () => {
  it('publishes approved content with the publish step, and nothing else', () => {
    expect(transitionFor(def, 'publish', 'approved')?.key).toBe('publish')
    expect(transitionFor(def, 'publish', 'draft')).toBeUndefined()
    expect(transitionFor(def, 'publish', 'review')).toBeUndefined()
  })

  it('unpublishes with the step that leads from published back to draft', () => {
    expect(transitionFor(def, 'unpublish', 'draft')?.key).toBe('unpublish')
  })
})

describe('stateForStep', () => {
  it('takes the public version down even when the working copy was edited', () => {
    expect(stateForStep(def, 'unpublish', 'draft', 'published')).toBe('published')
    expect(stateForStep(def, 'archive', 'draft', 'published')).toBe('published')
  })

  it('acts on the working copy for every other step, or when nothing is public', () => {
    expect(stateForStep(def, 'submit', 'draft', 'published')).toBe('draft')
    expect(stateForStep(def, 'publish', 'approved', 'published')).toBe('approved')
    expect(stateForStep(def, 'archive', 'draft', null)).toBe('draft')
  })
})

describe('decideRunFailure', () => {
  const now = new Date('2026-10-01T03:30:00Z')

  it('does not retry a refusal', () => {
    const refused = new APIError(
      'This item does not yet have the reviews the workflow requires.',
      403,
    )
    expect(decideRunFailure(refused, 1, now)).toEqual({
      status: 'refused',
      outcome: refused.message,
      nextAttemptAt: null,
    })
  })

  it('retries any other failure with backoff, then fails', () => {
    const boom = new Error('connection reset')
    expect(decideRunFailure(boom, 1, now)).toMatchObject({
      status: 'pending',
      nextAttemptAt: '2026-10-01T03:31:00.000Z',
    })
    expect(decideRunFailure(boom, 2, now)).toMatchObject({
      status: 'pending',
      nextAttemptAt: '2026-10-01T03:35:00.000Z',
    })
    expect(decideRunFailure(boom, SCHEDULE_MAX_ATTEMPTS, now)).toMatchObject({
      status: 'failed',
      nextAttemptAt: null,
    })
  })

  it('never puts the error message of an unexpected failure in the record', () => {
    const leak = new Error('password authentication failed for user "x"')
    expect(decideRunFailure(leak, SCHEDULE_MAX_ATTEMPTS, now).outcome).not.toMatch(/password/)
  })
})
