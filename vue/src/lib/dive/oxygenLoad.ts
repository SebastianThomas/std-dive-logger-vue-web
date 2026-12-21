import type { DiveComputer, DiveMeasurement, DiveProfile } from '@/lib/types/dive'
import { firstApplicable, lastApplicable } from '@/lib/dive/profileMetrics'

/** 10 m of seawater ≈ 1 atm - same approximation as po2Synthesis.ts / the backend's calculators. */
const METERS_PER_ATMOSPHERE = 10

/** Below this share of the profile with a known PO2, a calculated OTU would be an underestimate. */
const MIN_PO2_COVERAGE = 0.9

/** Stable per-computer key: computer id, else serial, else profile id. */
const computerKey = (profile: DiveProfile): string =>
  String(profile.diveComputer?.id ?? profile.diveComputer?.serialNumber ?? `profile-${profile.id}`)

function groupByComputer(profiles: DiveProfile[]): Map<string, DiveProfile[]> {
  const byComputer = new Map<string, DiveProfile[]>()
  for (const profile of profiles) {
    const key = computerKey(profile)
    byComputer.set(key, [...(byComputer.get(key) ?? []), profile])
  }
  return byComputer
}

export type ComputerOxygenLoad = {
  key: string
  computer?: DiveComputer
  /** All of this computer's profiles, for a coverage check. */
  profiles: DiveProfile[]
  startCns: number | null
  endCns: number | null
  /** As the device reported them; `null` when it doesn't (Shearwater, Divesoft). */
  otu: number | null
}

/**
 * CNS / OTU per computer, in profile order. Never mixed across computers: each has its own model
 * and residual load, so one's start next to another's end describes neither. Expects profiles
 * already run through `withDeviceReportedOxygenLoad`.
 */
export function oxygenLoadByComputer(profiles: DiveProfile[]): ComputerOxygenLoad[] {
  return [...groupByComputer(profiles)].map(([key, own]) => ({
    key,
    computer: own[0]?.diveComputer,
    profiles: own,
    startCns: firstApplicable(own, (s) => s.startCNS)?.summary.startCNS ?? null,
    endCns: lastApplicable(own, (s) => s.endCNS)?.summary.endCNS ?? null,
    // 0 counts as "not reported": Shearwater's UDDF used to be stored that way.
    otu: lastApplicable(own, (s) => s.o2Toxicity || null)?.summary.o2Toxicity ?? null,
  }))
}

/** OTUs per minute at `po2` (bar): ((PO2 - 0.5) / 0.5)^(5/6), 0 at or below 0.5 bar. */
const otuPerMinute = (po2: number): number => (po2 > 0.5 ? ((po2 - 0.5) / 0.5) ** (5 / 6) : 0)

const isPo2 = (value: number | null | undefined): value is number =>
  value != null && Number.isFinite(value) && value > 0

/** Each sample's PO2 as this profile's own data gives it; `null` where unknown. */
function po2Series(profile: DiveProfile): (number | null)[] {
  let mode: DiveMeasurement['mode']
  let loopPo2: number | null = null
  let fractionO2: number | null = null
  return profile.measurements.map(({ measurement: m }) => {
    mode = m.mode ?? mode
    fractionO2 = m.gas?.o2 ?? fractionO2
    const ambient = 1 + m.depth / METERS_PER_ATMOSPHERE
    if (mode === 'CC') {
      if (isPo2(m.po2?.measured)) loopPo2 = m.po2.measured
      // A setpoint above ambient pressure can't be reached, e.g. 1.3 bar at the surface.
      else if (isPo2(m.po2?.maxSetPoint)) loopPo2 = Math.min(m.po2.maxSetPoint, ambient)
      return loopPo2
    }
    if (fractionO2 != null) return fractionO2 * ambient
    return isPo2(m.po2?.calculated) ? m.po2.calculated : null
  })
}

/** OTUs over one profile, or `null` when its PO2 is unknown for too much of it. */
export function calculateProfileOtu(profile: DiveProfile): number | null {
  const samples = profile.measurements ?? []
  const po2 = po2Series({ ...profile, measurements: samples })
  let otu = 0
  let knownMs = 0
  let totalMs = 0
  for (let i = 1; i < samples.length; i++) {
    const from = samples[i - 1]!.measurement.time
    const to = samples[i]!.measurement.time
    // A cut section isn't dive time.
    if (profile.gaps?.some((gap) => gap.start < to && gap.end > from)) continue
    totalMs += to - from
    const a = po2[i - 1]
    const b = po2[i]
    if (a == null || b == null) continue
    knownMs += to - from
    otu += otuPerMinute((a + b) / 2) * ((to - from) / 60_000)
  }
  return totalMs > 0 && knownMs / totalMs >= MIN_PO2_COVERAGE ? otu : null
}

/**
 * OTUs for a dive none of whose computers report them, from the best single computer. On a
 * closed-circuit dive only one that logged the loop counts - an open-circuit backup's gas isn't
 * what was breathed - preferring measured PO2 over a setpoint; then the longest recording.
 */
export function calculateDiveOtu(
  profiles: DiveProfile[],
  isClosedCircuitDive: boolean,
): { otu: number; profiles: DiveProfile[] } | null {
  const has = (own: DiveProfile[], test: (m: DiveMeasurement) => boolean) =>
    own.some((p) => (p.measurements ?? []).some((m) => test(m.measurement)))
  const loggedLoop = (own: DiveProfile[]) => has(own, (m) => m.mode === 'CC')
  const measured = (own: DiveProfile[]) => (has(own, (m) => isPo2(m.po2?.measured)) ? 1 : 0)
  const length = (own: DiveProfile[]) => own.reduce((sum, p) => sum + (p.end - p.start), 0)

  const computers = [...groupByComputer(profiles).values()]
  const onLoop = isClosedCircuitDive || computers.some(loggedLoop)
  return (
    computers
      .filter((own) => !onLoop || loggedLoop(own))
      .flatMap((own) => {
        const otus = own.map(calculateProfileOtu)
        if (otus.some((otu) => otu == null)) return []
        return [{ profiles: own, otu: otus.reduce<number>((sum, otu) => sum + otu!, 0) }]
      })
      .sort(
        (a, b) =>
          measured(b.profiles) - measured(a.profiles) || length(b.profiles) - length(a.profiles),
      )[0] ?? null
  )
}
