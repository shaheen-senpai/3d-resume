import { useEffect, useRef } from 'react'
import { sceneState } from '../three/sceneState'
import './scroll-progress.css'

/**
 * Thin scroll meter on the right edge. Also the single source that feeds
 * page progress into the 3D scene, via a rAF loop reading window scroll
 * (works identically under Lenis and native scrolling).
 */
export function ScrollProgress() {
  const fill = useRef<HTMLSpanElement>(null)
  const label = useRef<HTMLSpanElement>(null)

  useEffect(() => {
    let raf = 0
    let last = -1

    const loop = () => {
      const doc = document.documentElement
      const max = doc.scrollHeight - window.innerHeight
      const p = max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0
      sceneState.progress = p

      // Recede the 3D stage once we leave the hero so content stays legible,
      // then let it surface again near the contact section.
      const vh = window.innerHeight
      const heroFactor = Math.max(0, 1 - window.scrollY / (vh * 0.85))
      const tailFactor = Math.max(0, (p - 0.86) / 0.14)
      // hero is full strength; content sections keep a high floor so the core
      // always reads as alive (text has its own scrim for legibility).
      const opacity = Math.min(1, Math.max(0.6 + 0.4 * heroFactor, 0.6 + 0.2 * tailFactor))
      doc.style.setProperty('--scene-opacity', opacity.toFixed(3))

      const pct = Math.round(p * 100)
      if (pct !== last) {
        last = pct
        if (fill.current) fill.current.style.transform = `scaleY(${p})`
        if (label.current) label.current.textContent = String(pct).padStart(2, '0')
      }
      raf = requestAnimationFrame(loop)
    }
    raf = requestAnimationFrame(loop)
    return () => cancelAnimationFrame(raf)
  }, [])

  return (
    <div className="scrollmeter" aria-hidden="true">
      <span ref={label} className="scrollmeter__num mono">
        00
      </span>
      <span className="scrollmeter__track">
        <span ref={fill} className="scrollmeter__fill" />
      </span>
    </div>
  )
}
