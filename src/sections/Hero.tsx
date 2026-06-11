import { useEffect, useRef } from 'react'
import { gsap } from 'gsap'
import { profile } from '../data/content'
import { scrollToTarget } from '../hooks/useSmoothScroll'
import { useSound } from '../audio/SoundContext'
import './hero.css'

export function Hero({ ready, reducedMotion }: { ready: boolean; reducedMotion: boolean }) {
  const root = useRef<HTMLDivElement>(null)
  const { play } = useSound()

  // orchestrated intro once the loader lifts
  useEffect(() => {
    if (reducedMotion || !ready || !root.current) return
    const el = root.current
    const ctx = gsap.context(() => {
      const lines = el.querySelectorAll<HTMLElement>('[data-hero-line]')
      const rest = el.querySelectorAll<HTMLElement>('[data-hero-fade]')
      gsap.set(lines, { yPercent: 110 })
      gsap.set(rest, { autoAlpha: 0, y: 20 })
      const tl = gsap.timeline({ defaults: { ease: 'expo.out' } })
      tl.to(lines, { yPercent: 0, duration: 1.1, stagger: 0.09 }, 0.05)
        .to(rest, { autoAlpha: 1, y: 0, duration: 0.8, stagger: 0.12 }, 0.5)
    }, el)
    return () => ctx.revert()
  }, [ready, reducedMotion])

  return (
    <section id="hero" className="hero" ref={root} data-shape="network">
      <div className="shell hero__grid">
        <p className="hero__loc mono" data-hero-fade>
          {profile.location}
        </p>

        <h1 className="hero__title">
          <span className="hero__line">
            <span data-hero-line>Shaheen</span>
          </span>
          <span className="hero__line">
            <span data-hero-line>Siddique</span>
          </span>
        </h1>

        <div className="hero__meta">
          <p className="hero__role" data-hero-fade>
            <span className="hero__role-dot" />
            {profile.role} · {profile.company}
          </p>
          <p className="hero__ethos" data-hero-fade>
            {profile.ethos}
          </p>
          <div className="hero__actions" data-hero-fade>
            <button
              className="btn btn--primary"
              onClick={() => {
                play('select')
                scrollToTarget('#work')
              }}
              onPointerEnter={() => play('hover')}
            >
              See the work
            </button>
            <a
              className="btn btn--ghost"
              href={`mailto:${profile.email}`}
              onPointerEnter={() => play('hover')}
            >
              Get in touch
            </a>
          </div>
        </div>
      </div>

      <button
        className="hero__scroll mono"
        data-hero-fade
        onClick={() => {
          play('select')
          scrollToTarget('#about')
        }}
        aria-label="Scroll to content"
      >
        <span>scroll</span>
        <span className="hero__scroll-line" />
      </button>
    </section>
  )
}
