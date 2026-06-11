// Lightweight shared state the R3F scene reads each frame without re-rendering.
// Updated imperatively by the scroll layer, the morph triggers, and pointer
// listeners.

import type { ShapeId } from './shapes'

export const sceneState = {
  // 0 → 1 across the whole page scroll
  progress: 0,
  // smoothed pointer in NDC-ish range [-1, 1]
  pointerX: 0,
  pointerY: 0,
  // the structure the core should morph toward
  shapeId: 'scatter' as ShapeId,
  // drag-to-spin angular velocity (consumed + decayed by the core)
  spinVX: 0,
  spinVY: 0,
  // whether the experience has started (post-ENTER) — gates motion intensity
  live: false,
  // queries-per-second-ish readout the HUD samples (driven by packet activity)
  pulse: 0,
}

let pointerBound = false

export function bindPointer(): () => void {
  if (pointerBound) return () => {}
  pointerBound = true
  const onMove = (e: PointerEvent) => {
    sceneState.pointerX = (e.clientX / window.innerWidth) * 2 - 1
    sceneState.pointerY = (e.clientY / window.innerHeight) * 2 - 1
  }
  window.addEventListener('pointermove', onMove, { passive: true })
  return () => {
    window.removeEventListener('pointermove', onMove)
    pointerBound = false
  }
}
