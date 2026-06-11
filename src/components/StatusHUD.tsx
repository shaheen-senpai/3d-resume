import { useEffect, useRef } from 'react'
import { sceneState } from '../three/sceneState'
import { structureMeta } from '../data/morph'
import type { ShapeId } from '../three/shapes'
import './hud.css'

/**
 * Diegetic terminal readout: what structure the core currently is, a faux
 * queries/sec derived from packet activity, and uptime. Reads scene state via
 * rAF and writes to refs — never re-renders.
 */
export function StatusHUD({ reducedMotion }: { reducedMotion: boolean }) {
  const nameRef = useRef<HTMLSpanElement>(null)
  const noteRef = useRef<HTMLSpanElement>(null)
  const qpsRef = useRef<HTMLSpanElement>(null)
  const upRef = useRef<HTMLSpanElement>(null)

  useEffect(() => {
    let raf = 0
    let lastShape: ShapeId | null = null
    let qps = 1.2
    let start = performance.now()
    let frame = 0

    const loop = (now: number) => {
      frame++
      if (sceneState.shapeId !== lastShape) {
        lastShape = sceneState.shapeId
        const m = structureMeta[lastShape]
        if (nameRef.current) nameRef.current.textContent = m.name
        if (noteRef.current) noteRef.current.textContent = m.note
      }
      // update the cheap readouts a few times a second, not every frame
      if (frame % 8 === 0) {
        const target = 0.6 + sceneState.pulse * 1.8 + (reducedMotion ? 0 : Math.sin(now / 900) * 0.2)
        qps += (target - qps) * 0.25
        if (qpsRef.current) qpsRef.current.textContent = `${Math.max(0.1, qps).toFixed(1)}k`
        const secs = Math.floor((now - start) / 1000)
        if (upRef.current)
          upRef.current.textContent = `${String(Math.floor(secs / 60)).padStart(2, '0')}:${String(
            secs % 60,
          ).padStart(2, '0')}`
      }
      raf = requestAnimationFrame(loop)
    }
    raf = requestAnimationFrame(loop)
    return () => cancelAnimationFrame(raf)
  }, [reducedMotion])

  return (
    <aside className="hud" aria-hidden="true">
      <div className="hud__row hud__row--main">
        <span className="hud__led" />
        <span ref={nameRef} className="hud__name mono">
          service_mesh
        </span>
        <span ref={noteRef} className="hud__note mono">
          distributed nodes
        </span>
      </div>
      <div className="hud__row hud__row--meta mono">
        <span>
          q/s <span ref={qpsRef} className="hud__val">1.2k</span>
        </span>
        <span className="hud__sep">·</span>
        <span>
          uptime <span ref={upRef} className="hud__val">00:00</span>
        </span>
        {!reducedMotion && (
          <>
            <span className="hud__sep hud__hint-sep">·</span>
            <span className="hud__hint">drag to rotate</span>
          </>
        )}
      </div>
    </aside>
  )
}
