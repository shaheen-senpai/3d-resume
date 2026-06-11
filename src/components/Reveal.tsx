import { createElement, useEffect, useRef } from 'react'
import type { ElementType, ReactNode } from 'react'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { useReducedMotion } from '../hooks/useReducedMotion'
import { useSound } from '../audio/SoundContext'

gsap.registerPlugin(ScrollTrigger)

type Props = {
  children: ReactNode
  as?: ElementType
  className?: string
  /** stagger direct children instead of the element itself */
  stagger?: boolean
  y?: number
  delay?: number
  cue?: boolean
  /** forwarded as data-shape, for the Data-Core morph driver */
  dataShape?: string
}

/**
 * Enhances an already-visible element with a scroll-triggered entrance.
 * Default state is fully visible (set in CSS / inline), so if JS never runs
 * or reduced motion is on, the content is simply there — never gated.
 */
export function Reveal({
  children,
  as = 'div',
  className,
  stagger = false,
  y = 28,
  delay = 0,
  cue = false,
  dataShape,
}: Props) {
  const ref = useRef<HTMLElement>(null)
  const reduced = useReducedMotion()
  const { play } = useSound()

  useEffect(() => {
    if (reduced || !ref.current) return
    const el = ref.current
    const targets = stagger ? (Array.from(el.children) as HTMLElement[]) : [el]
    if (targets.length === 0) return

    const ctx = gsap.context(() => {
      gsap.set(targets, { autoAlpha: 0, y })
      gsap.to(targets, {
        autoAlpha: 1,
        y: 0,
        duration: 0.9,
        delay,
        ease: 'power3.out',
        stagger: stagger ? 0.08 : 0,
        scrollTrigger: {
          trigger: el,
          start: 'top 82%',
          once: true,
          onEnter: cue ? () => play('reveal') : undefined,
        },
      })
    }, el)

    return () => ctx.revert()
  }, [reduced, stagger, y, delay, cue, play])

  return createElement(as, { ref, className, 'data-shape': dataShape }, children)
}
