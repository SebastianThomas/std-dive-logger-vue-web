import { describe, expect, it } from 'vitest'
import { applyTrimDrag } from '@/lib/graph/trimSelection'
import type { TrimSelection } from '@/lib/types/dive'

const bounds = { start: 0, end: 100 }
const full: TrimSelection = { start: 0, end: 100, cuts: [] }
const MIN = 1

describe('applyTrimDrag (remove)', () => {
  it('trims the start when the span reaches the kept start', () => {
    const r = applyTrimDrag(full, { start: 0, end: 20 }, 'remove', bounds, 0, MIN)
    expect(r).toEqual({ ok: true, selection: { start: 20, end: 100, cuts: [] } })
  })

  it('trims the end when the span reaches the kept end, dragged right to left', () => {
    const r = applyTrimDrag(full, { start: 100, end: 70 }, 'remove', bounds, 0, MIN)
    expect(r).toEqual({ ok: true, selection: { start: 0, end: 70, cuts: [] } })
  })

  it('treats a span starting in already-trimmed lead as a start trim', () => {
    const current = { start: 20, end: 100, cuts: [] }
    const r = applyTrimDrag(current, { start: 10, end: 30 }, 'remove', bounds, 0, MIN)
    expect(r.ok && r.selection.start).toBe(30)
  })

  it('honours the edge tolerance', () => {
    const r = applyTrimDrag(full, { start: 3, end: 20 }, 'remove', bounds, 5, MIN)
    expect(r.ok && r.selection).toEqual({ start: 20, end: 100, cuts: [] })
  })

  it('adds a cut for a span in the middle and merges overlapping cuts', () => {
    const first = applyTrimDrag(full, { start: 40, end: 50 }, 'remove', bounds, 0, MIN)
    expect(first.ok && first.selection.cuts).toEqual([{ start: 40, end: 50 }])
    const second = applyTrimDrag(
      first.ok ? first.selection : full,
      { start: 45, end: 60 },
      'remove',
      bounds,
      0,
      MIN,
    )
    expect(second.ok && second.selection.cuts).toEqual([{ start: 40, end: 60 }])
  })

  it('folds a cut that a new edge trim reaches into the trim', () => {
    const current = { start: 0, end: 100, cuts: [{ start: 30, end: 40 }] }
    const r = applyTrimDrag(current, { start: 0, end: 35 }, 'remove', bounds, 0, MIN)
    expect(r.ok && r.selection).toEqual({ start: 40, end: 100, cuts: [] })
  })

  it('refuses to remove everything', () => {
    const r = applyTrimDrag(full, { start: 0, end: 100 }, 'remove', bounds, 0, MIN)
    expect(r.ok).toBe(false)
  })

  it('refuses an empty span', () => {
    expect(applyTrimDrag(full, { start: 50, end: 50 }, 'remove', bounds, 0, MIN).ok).toBe(false)
  })
})

describe('applyTrimDrag (keep)', () => {
  it('keeps only the span and drops cuts outside it', () => {
    const current = { start: 0, end: 100, cuts: [{ start: 10, end: 15 }, { start: 50, end: 55 }] }
    const r = applyTrimDrag(current, { start: 40, end: 80 }, 'keep', bounds, 0, MIN)
    expect(r.ok && r.selection).toEqual({ start: 40, end: 80, cuts: [{ start: 50, end: 55 }] })
  })

  it('can widen the kept range back out', () => {
    const current = { start: 30, end: 60, cuts: [] }
    const r = applyTrimDrag(current, { start: 0, end: 100 }, 'keep', bounds, 0, MIN)
    expect(r.ok && r.selection).toEqual({ start: 0, end: 100, cuts: [] })
  })

  it('clamps to the profile bounds', () => {
    const r = applyTrimDrag(full, { start: -10, end: 120 }, 'keep', bounds, 0, MIN)
    expect(r.ok && r.selection).toEqual({ start: 0, end: 100, cuts: [] })
  })
})
