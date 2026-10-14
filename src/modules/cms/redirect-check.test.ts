// Author: M Azim Abdul Majeed | Assisted-by: Claude Code | Created: 2026-09-30T07:15Z | Version: 1
// The checker's oracle (F-031, AC-042, R-044): each disposition's expected answer, the N of M
// summary and the never-event count, against a fake site. Tests src/modules/cms/redirect-check.ts.
import { describe, expect, it } from 'vitest'

import {
  checkRow,
  hopProblems,
  inventoryRows,
  summarise,
  type InventoryRow,
  type ProbeAnswer,
} from './redirect-check'
import { parseCsv } from '../migration/csv'

const site =
  (answers: Record<string, ProbeAnswer>) =>
  async (path: string): Promise<ProbeAnswer> =>
    answers[path] ?? { status: 404, location: null }

const row = (
  path: string,
  disposition: InventoryRow['disposition'],
  target: string | null = null,
): InventoryRow => ({
  key: path,
  host: 'iman.academy',
  path,
  disposition,
  target,
})

describe('parseCsv and inventoryRows', () => {
  it('reads quoted fields with commas, doubled quotes and line breaks', () => {
    expect(parseCsv('a,b\r\n"x, y","say ""hi"""\n\n')).toEqual([
      ['a', 'b'],
      ['x, y', 'say "hi"'],
    ])
  })

  it("reads today's inventory, which has no disposition column yet", () => {
    const rows = inventoryRows(
      'key,type,url,notes\npage-1330,page,https://iman.academy/our-journey/,"a, b"\n',
    )
    expect(rows).toEqual([
      {
        key: 'page-1330',
        host: 'iman.academy',
        path: '/our-journey/',
        disposition: null,
        target: null,
      },
    ])
  })

  it('marks a row it cannot read, and the check fails that row instead of the whole run', async () => {
    const [bad, badTarget] = inventoryRows(
      'key,url,disposition,target_url\nx,not a url,keep,\ny,https://iman.academy/y/,redirect,not a url\n',
    )
    expect(bad!.unreadable).toMatch(/not a full URL/)
    expect(badTarget!.unreadable).toMatch(/target/)
    let asked = 0
    const result = await checkRow(bad!, async () => {
      asked++
      return { status: 200, location: null }
    })
    expect(result).toMatchObject({ outcome: 'fail' })
    expect(asked).toBe(0)
  })

  it('reads the disposition and target columns F-005 adds', () => {
    const rows = inventoryRows(
      'key,url,disposition,target_url\np,https://iman.academy/a/,Redirect,https://iman.academy/en/a/\nq,https://iman.academy/b/,unknown,\n',
    )
    expect(rows[0]).toMatchObject({ disposition: 'redirect', target: '/en/a/' })
    expect(rows[1]!.disposition).toBeNull()
  })
})

describe('checkRow', () => {
  const answers = site({
    '/kept/': { status: 200, location: null },
    '/moved/': { status: 301, location: '/en/moved' },
    '/en/moved': { status: 200, location: null },
    '/broken-target/': { status: 301, location: '/nowhere' },
    '/two-step/': { status: 308, location: '/kept/' },
    '/gone/': { status: 410, location: null },
    '/away/': { status: 301, location: 'https://trust.iman.academy/' },
  })

  it('keep and improve need 200 at the same address; a 404 there is a never-event', async () => {
    expect(await checkRow(row('/kept/', 'keep'), answers)).toMatchObject({ outcome: 'pass' })
    expect(await checkRow(row('/kept/', 'improve'), answers)).toMatchObject({ outcome: 'pass' })
    expect(await checkRow(row('/missing/', 'keep'), answers)).toMatchObject({
      outcome: 'fail',
      neverEvent: true,
    })
    expect(await checkRow(row('/moved/', 'keep'), answers)).toMatchObject({
      outcome: 'fail',
      neverEvent: false,
    })
  })

  it('redirect and merge need one 301 to a 200, and to the inventory target when named', async () => {
    expect(await checkRow(row('/moved/', 'redirect', '/en/moved/'), answers)).toMatchObject({
      outcome: 'pass',
    })
    expect(await checkRow(row('/moved/', 'merge'), answers)).toMatchObject({ outcome: 'pass' })
    expect(await checkRow(row('/moved/', 'redirect', '/en/other'), answers)).toMatchObject({
      outcome: 'fail',
    })
    expect(await checkRow(row('/broken-target/', 'redirect'), answers)).toMatchObject({
      outcome: 'fail',
    })
    expect(await checkRow(row('/two-step/', 'redirect'), answers)).toMatchObject({
      outcome: 'fail',
    })
    expect(await checkRow(row('/missing/', 'redirect'), answers)).toMatchObject({
      outcome: 'fail',
      neverEvent: true,
    })
    expect(await checkRow(row('/away/', 'redirect'), answers)).toMatchObject({
      outcome: 'not-checked',
    })
  })

  it('retire passes with 404 or 410 only, and its 404 is not a never-event', async () => {
    expect(await checkRow(row('/gone/', 'retire'), answers)).toMatchObject({ outcome: 'pass' })
    expect(await checkRow(row('/missing/', 'retire'), answers)).toMatchObject({
      outcome: 'pass',
      neverEvent: false,
    })
    expect(await checkRow(row('/kept/', 'retire'), answers)).toMatchObject({ outcome: 'fail' })
  })

  it('archive is reported apart; no disposition fails without asking the site', async () => {
    let asked = 0
    const counting = async (p: string) => {
      asked++
      return answers(p)
    }
    expect(await checkRow(row('/kept/', 'archive'), counting)).toMatchObject({
      outcome: 'not-checked',
    })
    expect(await checkRow(row('/kept/', null), counting)).toMatchObject({ outcome: 'fail' })
    expect(asked).toBe(0)
  })

  it('summarises as N of M with the never-event count', async () => {
    const results = await Promise.all([
      checkRow(row('/kept/', 'keep'), answers),
      checkRow(row('/missing/', 'keep'), answers),
      checkRow(row('/kept/', 'archive'), answers),
    ])
    expect(summarise(results)).toEqual({
      total: 3,
      pass: 1,
      fail: 1,
      notChecked: 1,
      neverEvents: 1,
    })
  })
})

describe('hopProblems', () => {
  it('finds chains, loops and redirects into a gone address', () => {
    const table = new Map([
      ['/a', { target: '/b', status: '301' as const }],
      ['/b', { target: '/c/', status: '301' as const }],
      ['/self', { target: '/self/', status: '301' as const }],
      ['/to-gone', { target: '/gone', status: '301' as const }],
      ['/gone', { target: null, status: '410' as const }],
      ['/fine', { target: '/en', status: '301' as const }],
      ['/external', { target: 'https://trust.iman.academy/', status: '301' as const }],
    ])
    expect(hopProblems(table)).toEqual([
      '/a to /b, which itself answers 301',
      '/self points at itself',
      '/to-gone to /gone, which itself answers 410',
    ])
  })
})
