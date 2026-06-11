import { useEffect } from 'react'
import { sceneState } from './sceneState'

const IGNORE = 'a,button,summary,input,textarea,label,details,p,h1,h2,h3,li,dd,dt,.case'

/**
 * Grab empty space to spin the core. Bound at the window level so it never
 * fights the canvas/content stacking: a drag starts only on a non-interactive,
 * non-text background target, and only for mouse/pen (touch is left to scroll).
 */
export function useDragSpin(enabled: boolean): void {
  useEffect(() => {
    if (!enabled) return
    let dragging = false
    let lastX = 0
    let lastY = 0

    const onDown = (e: PointerEvent) => {
      if (e.pointerType === 'touch') return
      const target = e.target as HTMLElement | null
      if (target && target.closest(IGNORE)) return
      dragging = true
      lastX = e.clientX
      lastY = e.clientY
      document.body.style.cursor = 'grabbing'
    }
    const onMove = (e: PointerEvent) => {
      if (!dragging) return
      const dx = e.clientX - lastX
      const dy = e.clientY - lastY
      lastX = e.clientX
      lastY = e.clientY
      sceneState.spinVY += dx * 0.00035
      sceneState.spinVX += dy * 0.00025
    }
    const onUp = () => {
      dragging = false
      document.body.style.cursor = ''
    }

    window.addEventListener('pointerdown', onDown)
    window.addEventListener('pointermove', onMove, { passive: true })
    window.addEventListener('pointerup', onUp)
    window.addEventListener('pointercancel', onUp)
    return () => {
      window.removeEventListener('pointerdown', onDown)
      window.removeEventListener('pointermove', onMove)
      window.removeEventListener('pointerup', onUp)
      window.removeEventListener('pointercancel', onUp)
      document.body.style.cursor = ''
    }
  }, [enabled])
}
