// Author: M Azim Abdul Majeed | Assisted-by: Claude Code | Created: 2026-09-24T14:50Z | Version: 1
// Unit tests for the workflow engine (F-024: R-084, R-046, AC-032, AC-034; F-022: AC-028; A-004).
import { describe, expect, it } from 'vitest'

import {
  DEFAULT_EDITORIAL_WORKFLOW as editorial,
  availableTransitions,
  decide,
  isOrphaned,
  type HistoryEvent,
  type WorkflowDefinition,
} from './engine'

const role = (...permissions: string[]) => ({ id: permissions.join(), permissions })
const person = (id: number, ...permissions: string[]) => ({
  id,
  status: 'active',
  roles: [{ role: role(...permissions) }],
})
const author = person(1, 'cms.content.create', 'cms.content.edit')
const reviewerA = person(2, 'cms.content.review')
const reviewerB = person(3, 'cms.content.review')
const publisher = person(4, 'cms.content.review', 'cms.content.publish')

const submitted: HistoryEvent[] = [{ transition: 'submit', from: 'draft', to: 'review', actor: 1 }]

describe('the default editorial workflow (A-004)', () => {
  it('an author submits a draft for review', () => {
    expect(
      decide(editorial, { state: 'draft', transition: 'submit', actor: author, history: [] }),
    ).toMatchObject({
      allowed: true,
      to: 'review',
    })
  })

  it('a reviewer approves, and one review moves it to approved', () => {
    expect(
      decide(editorial, {
        state: 'review',
        transition: 'approve',
        actor: reviewerA,
        history: submitted,
      }),
    ).toMatchObject({ allowed: true, to: 'approved', approval: true, approvalsAfter: 1 })
  })

  it('an author without the review permission cannot approve', () => {
    expect(
      decide(editorial, {
        state: 'review',
        transition: 'approve',
        actor: author,
        history: submitted,
      }),
    ).toEqual({ allowed: false, reason: 'not-permitted' })
  })

  it('a return needs a comment', () => {
    expect(
      decide(editorial, {
        state: 'review',
        transition: 'return',
        actor: reviewerA,
        history: submitted,
      }),
    ).toEqual({ allowed: false, reason: 'comment-required' })
    expect(
      decide(editorial, {
        state: 'review',
        transition: 'return',
        actor: reviewerA,
        history: submitted,
        comment: 'Please shorten the intro.',
      }),
    ).toMatchObject({ allowed: true, to: 'draft' })
  })

  it('nothing is published straight from a draft (R-046)', () => {
    expect(
      decide(editorial, { state: 'draft', transition: 'publish', actor: publisher, history: [] }),
    ).toEqual({
      allowed: false,
      reason: 'not-from-this-state',
    })
  })

  it('a reviewer cannot approve their own submission', () => {
    const selfSubmitted: HistoryEvent[] = [
      { transition: 'submit', from: 'draft', to: 'review', actor: 4 },
    ]
    expect(
      decide(editorial, {
        state: 'review',
        transition: 'approve',
        actor: publisher,
        history: selfSubmitted,
      }),
    ).toEqual({ allowed: false, reason: 'own-submission' })
  })
})

describe('two reviews required (AC-032)', () => {
  const twoReviews: WorkflowDefinition = { ...editorial, requiredApprovals: 2 }

  it('one approval records the review but does not move the item on', () => {
    expect(
      decide(twoReviews, {
        state: 'review',
        transition: 'approve',
        actor: reviewerA,
        history: submitted,
      }),
    ).toMatchObject({ allowed: true, to: 'review', approvalsAfter: 1 })
  })

  it('the same reviewer cannot approve twice', () => {
    const once = [...submitted, { transition: 'approve', from: 'review', to: 'review', actor: 2 }]
    expect(
      decide(twoReviews, {
        state: 'review',
        transition: 'approve',
        actor: reviewerA,
        history: once,
      }),
    ).toEqual({
      allowed: false,
      reason: 'already-approved',
    })
  })

  it('a second reviewer completes the reviews', () => {
    const once = [...submitted, { transition: 'approve', from: 'review', to: 'review', actor: 2 }]
    expect(
      decide(twoReviews, {
        state: 'review',
        transition: 'approve',
        actor: reviewerB,
        history: once,
      }),
    ).toMatchObject({ allowed: true, to: 'approved', approvalsAfter: 2 })
  })

  it('publishing checks the reviews the definition requires now, not when the item was approved', () => {
    const approvedOnce = [
      ...submitted,
      { transition: 'approve', from: 'review', to: 'approved', actor: 2 },
    ]
    expect(
      decide(editorial, {
        state: 'approved',
        transition: 'publish',
        actor: publisher,
        history: approvedOnce,
      }),
    ).toMatchObject({ allowed: true, to: 'published' })
    expect(
      decide(twoReviews, {
        state: 'approved',
        transition: 'publish',
        actor: publisher,
        history: approvedOnce,
      }),
    ).toEqual({ allowed: false, reason: 'approvals-missing' })
  })

  it('approvals from an earlier round do not count after the item was returned', () => {
    const history: HistoryEvent[] = [
      ...submitted,
      { transition: 'approve', from: 'review', to: 'approved', actor: 2 },
      { transition: 'return', from: 'approved', to: 'draft', actor: 3 },
      { transition: 'submit', from: 'draft', to: 'review', actor: 1 },
    ]
    expect(
      decide(editorial, { state: 'review', transition: 'approve', actor: reviewerA, history }),
    ).toMatchObject({
      allowed: true,
      approvalsAfter: 1,
    })
  })
})

describe('reviewer and publisher separated (AC-028)', () => {
  const separated: WorkflowDefinition = { ...editorial, separateReviewerAndPublisher: true }
  const approvedByPublisher = [
    ...submitted,
    { transition: 'approve', from: 'review', to: 'approved', actor: 4 },
  ]

  it('the person who approved cannot publish the same item', () => {
    expect(
      decide(separated, {
        state: 'approved',
        transition: 'publish',
        actor: publisher,
        history: approvedByPublisher,
      }),
    ).toEqual({ allowed: false, reason: 'reviewer-cannot-publish' })
  })

  it('without the setting, they can', () => {
    expect(
      decide(editorial, {
        state: 'approved',
        transition: 'publish',
        actor: publisher,
        history: approvedByPublisher,
      }),
    ).toMatchObject({ allowed: true })
  })
})

describe('definitions are data (AC-034)', () => {
  it('a new state and transition are used without code', () => {
    const extended: WorkflowDefinition = {
      ...editorial,
      states: [...editorial.states, { key: 'legal', label: 'Legal check', phase: 'review' }],
      transitions: [
        ...editorial.transitions,
        {
          key: 'to-legal',
          label: 'Send to legal',
          from: ['approved'],
          to: 'legal',
          permission: 'cms.content.review',
        },
      ],
    }
    const approved = [
      ...submitted,
      { transition: 'approve', from: 'review', to: 'approved', actor: 2 },
    ]
    expect(
      availableTransitions(extended, {
        state: 'approved',
        actor: reviewerB,
        history: approved,
      }).map((t) => t.key),
    ).toContain('to-legal')
  })

  it('an item in a removed state is flagged, and no step is offered from it', () => {
    expect(isOrphaned(editorial, 'legal')).toBe(true)
    expect(isOrphaned(editorial, 'draft')).toBe(false)
    expect(
      availableTransitions(editorial, { state: 'legal', actor: publisher, history: [] }),
    ).toEqual([])
  })
})

describe('sites (D-023)', () => {
  it('a Trust-only editor cannot submit a main-site page', () => {
    const trustEditor = {
      id: 9,
      status: 'active',
      roles: [{ role: role('cms.content.edit'), site: { id: 2 } }],
    }
    expect(
      decide(editorial, {
        state: 'draft',
        transition: 'submit',
        actor: trustEditor,
        site: 1,
        history: [],
      }),
    ).toEqual({ allowed: false, reason: 'not-permitted' })
    expect(
      decide(editorial, {
        state: 'draft',
        transition: 'submit',
        actor: trustEditor,
        site: 2,
        history: [],
      }),
    ).toMatchObject({ allowed: true })
  })
})
