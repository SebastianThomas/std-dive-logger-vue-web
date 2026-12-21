import type { TimeRange, TrimSelection } from '@/lib/types/dive'
import { mergeRanges } from '@/lib/graph/profileCuts'

/** What a drag across the chart does in trim mode. */
export type TrimDragMode = 'remove' | 'keep'

export type TrimDragResult = { ok: true; selection: TrimSelection } | { ok: false; reason: string }

/**
 * Applies one dragged span [a, b] (real times, already snapped to samples) to a trim selection.
 * - keep: the span becomes the kept range; cuts outside it are dropped.
 * - remove: a span reaching (within `edgeTolerance`) the kept range's start/end trims that end,
 *   anything else becomes a cut. Cuts that end up touching an edge are folded into the trim.
 */
export function applyTrimDrag(
  current: TrimSelection,
  span: TimeRange,
  mode: TrimDragMode,
  bounds: TimeRange,
  edgeTolerance: number,
  minKeptMs: number,
): TrimDragResult {
  const a = Math.max(Math.min(span.start, span.end), bounds.start)
  const b = Math.min(Math.max(span.start, span.end), bounds.end)
  if (b <= a) return { ok: false, reason: 'Drag across the profile to select a section.' }

  let start = current.start
  let end = current.end
  let cuts = current.cuts.map((c) => ({ ...c }))

  if (mode === 'keep') {
    if (b - a < minKeptMs) return { ok: false, reason: 'Select a longer section to keep.' }
    start = a
    end = b
  } else {
    const fromStart = a <= start + edgeTolerance
    const toEnd = b >= end - edgeTolerance
    if (fromStart && toEnd) {
      return { ok: false, reason: 'That would remove the whole profile.' }
    }
    if (fromStart) start = Math.max(start, b)
    else if (toEnd) end = Math.min(end, a)
    else cuts.push({ start: a, end: b })
  }

  // Cuts only live strictly inside the kept range; one touching an edge just moves that edge.
  cuts = mergeRanges(cuts)
  let changed = true
  while (changed) {
    changed = false
    cuts = cuts.filter((c) => {
      if (c.end <= start || c.start >= end) return false
      if (c.start <= start) {
        start = c.end
        changed = true
        return false
      }
      if (c.end >= end) {
        end = c.start
        changed = true
        return false
      }
      return true
    })
  }

  if (end - start < minKeptMs) {
    return { ok: false, reason: 'That would remove (almost) the whole profile.' }
  }
  return { ok: true, selection: { start, end, cuts } }
}
