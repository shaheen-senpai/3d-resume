import { useEffect } from 'react'
import Lenis from 'lenis'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'

gsap.registerPlugin(ScrollTrigger)

let lenisInstance: Lenis | null = null

export function getLenis(): Lenis | null {
  return lenisInstance
}

/**
 * Installs Lenis smooth scroll and bridges it to GSAP ScrollTrigger.
 * When `enabled` is false (reduced motion), native scrolling is used and
 * ScrollTrigger reads window scroll directly — nothing is hijacked.
 */
export function useSmoothScroll(enabled: boolean): void {
  useEffect(() => {
    if (!enabled) {
      // Still let ScrollTrigger track native scroll.
      ScrollTrigger.refresh()
      return
    }

    const lenis = new Lenis({
      duration: 1.1,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
      wheelMultiplier: 1,
      touchMultiplier: 1.6,
    })
    lenisInstance = lenis

    lenis.on('scroll', ScrollTrigger.update)

    const onRaf = (time: number) => {
      lenis.raf(time * 1000)
    }
    gsap.ticker.add(onRaf)
    gsap.ticker.lagSmoothing(0)

    const refresh = () => ScrollTrigger.refresh()
    window.addEventListener('load', refresh)
    // settle after fonts/layout
    const t = window.setTimeout(refresh, 350)

    return () => {
      gsap.ticker.remove(onRaf)
      window.removeEventListener('load', refresh)
      window.clearTimeout(t)
      lenis.destroy()
      lenisInstance = null
    }
  }, [enabled])
}

/** Programmatic scroll that respects Lenis when present. */
export function scrollToTarget(target: string | HTMLElement): void {
  const lenis = getLenis()
  if (lenis) {
    lenis.scrollTo(target, { offset: 0, duration: 1.2 })
  } else {
    const el = typeof target === 'string' ? document.querySelector(target) : target
    el?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }
}
