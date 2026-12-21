import { describe, it, expect } from 'vitest'
import { calculateDiveOtu, calculateProfileOtu, oxygenLoadByComputer } from '@/lib/dive/oxygenLoad'
import type { DiveMeasurement, DiveProfile, DiveProfileSummary, TimeRange } from '@/lib/types/dive'

const MIN = 60_000

/** One sample a minute, all alike. */
const profile = (
  computerId: number,
  minutes: number,
  sample: Partial<DiveMeasurement> = {},
  over: { summary?: Partial<DiveProfileSummary>; start?: number; gaps?: TimeRange[] } = {},
): DiveProfile => {
  const start = over.start ?? 0
  const end = start + minutes * MIN
  return {
    id: computerId * 1000 + start,
    diveComputer: { id: computerId, customIdentifier: `Computer ${computerId}` },
    start,
    end,
    gaps: over.gaps,
    summary: { start, end, ...over.summary },
    measurements: Array.from({ length: minutes + 1 }, (_, i) => ({
      id: i,
      measurement: { time: start + i * MIN, depth: 10, deco: [], ...sample },
    })),
  } as unknown as DiveProfile
}

const o2 = (fraction: number) => ({ o2: fraction, n2: 1 - fraction, he: 0, h2: 0 })
const onLoop = (measured: number): Partial<DiveMeasurement> => ({ mode: 'CC', po2: { measured } })

describe('oxygenLoadByComputer', () => {
  it("keeps each computer's CNS apart", () => {
    const loads = oxygenLoadByComputer([
      profile(1, 60, {}, { summary: { startCNS: 2, endCNS: 30 } }),
      profile(2, 60, {}, { summary: { endCNS: 8 } }),
    ])
    expect(loads.map((l) => [l.computer?.customIdentifier, l.startCns, l.endCns])).toEqual([
      ['Computer 1', 2, 30],
      ['Computer 2', null, 8],
    ])
  })

  it('joins several profiles of one computer, whatever their order', () => {
    const loads = oxygenLoadByComputer([
      profile(1, 20, {}, { start: 40 * MIN, summary: { startCNS: 9, endCNS: 12 } }),
      profile(1, 20, {}, { summary: { startCNS: 1, endCNS: 9 } }),
    ])
    expect(loads).toHaveLength(1)
    expect(loads[0]).toMatchObject({ startCns: 1, endCns: 12 })
  })

  it('treats a stored 0 OTU as not reported', () => {
    expect(oxygenLoadByComputer([profile(1, 60, {}, { summary: { o2Toxicity: 0 } })])[0]!.otu).toBe(
      null,
    )
  })
})

describe('calculateProfileOtu', () => {
  it('is one OTU per minute at 1.0 bar, and none at or below 0.5', () => {
    expect(calculateProfileOtu(profile(1, 60, { gas: o2(0.5) }))).toBeCloseTo(60, 5)
    expect(calculateProfileOtu(profile(1, 60, { gas: o2(0.21) }))).toBe(0)
  })

  it("uses the loop's PO2 on closed circuit, not the diluent's", () => {
    const p = profile(1, 60, { ...onLoop(1.3), gas: o2(0.21) })
    expect(calculateProfileOtu(p)).toBeCloseTo(60 * 1.6 ** (5 / 6), 5)
  })

  it('leaves out a cut section', () => {
    const p = profile(1, 60, { gas: o2(0.5) }, { gaps: [{ start: 20 * MIN, end: 30 * MIN }] })
    expect(calculateProfileOtu(p)).toBeCloseTo(50, 5)
  })

  it('gives nothing when the PO2 is unknown', () => {
    expect(calculateProfileOtu(profile(1, 60))).toBeNull()
    expect(calculateProfileOtu(profile(1, 0, { gas: o2(0.5) }))).toBeNull()
  })
})

describe('calculateDiveOtu', () => {
  const backup = profile(2, 90, { mode: 'OC', gas: o2(0.5) })

  it("ignores an open-circuit backup's gas on a closed-circuit dive", () => {
    expect(calculateDiveOtu([backup], true)).toBeNull()
    expect(calculateDiveOtu([backup, profile(1, 60, onLoop(1.0))], false)?.otu).toBeCloseTo(60, 5)
  })

  it('prefers measured PO2 over a longer setpoint-only recording', () => {
    const setpoint = profile(2, 90, { mode: 'CC', po2: { maxSetPoint: 1.3 } })
    expect(calculateDiveOtu([setpoint, profile(1, 60, onLoop(1.0))], true)?.otu).toBeCloseTo(60, 5)
  })

  it('adds up one computer that split the dive in two', () => {
    const parts = [
      profile(1, 20, { gas: o2(0.5) }),
      profile(1, 30, { gas: o2(0.5) }, { start: 25 * MIN }),
    ]
    expect(calculateDiveOtu(parts, false)?.otu).toBeCloseTo(50, 5)
  })
})
