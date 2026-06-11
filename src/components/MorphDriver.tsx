import { useEffect } from 'react'
import { sceneState } from '../three/sceneState'
import type { ShapeId } from '../three/shapes'

/**
 * Watches every element carrying a `data-shape` attribute and points the
 * Data-Core at whichever one is crossing the centre of the viewport. This is
 * what makes each section — and each project — morph the structure.
 */
export function MorphDriver() {
  useEffect(() => {
    const els = Array.from(document.querySelectorAll<HTMLElement>('[data-shape]'))
    if (els.length === 0) return

    const obs = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting) {
            const shape = (e.target as HTMLElement).dataset.shape as ShapeId | undefined
            if (shape) sceneState.shapeId = shape
          }
        })
      },
      // a thin band across the vertical centre — only the centred element fires
      { rootMargin: '-48% 0px -48% 0px', threshold: 0 },
    )
    els.forEach((el) => obs.observe(el))
    return () => obs.disconnect()
  }, [])

  return null
}
