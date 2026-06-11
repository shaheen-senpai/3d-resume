import { useEffect, useState } from 'react'
import { sections, profile } from '../data/content'
import { scrollToTarget } from '../hooks/useSmoothScroll'
import { useSound } from '../audio/SoundContext'
import { SoundToggle } from './SoundToggle'
import './nav.css'

export function Nav() {
  const [active, setActive] = useState('hero')
  const { play } = useSound()

  // observe sections to light the active nav item
  useEffect(() => {
    const els = sections
      .map((s) => document.getElementById(s.id))
      .filter((el): el is HTMLElement => !!el)

    const obs = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting) setActive(e.target.id)
        })
      },
      { rootMargin: '-45% 0px -50% 0px', threshold: 0 },
    )
    els.forEach((el) => obs.observe(el))
    return () => obs.disconnect()
  }, [])

  const go = (id: string) => {
    play('select')
    scrollToTarget(`#${id}`)
  }

  return (
    <header className="nav">
      <a
        className="nav__brand mono"
        href="#hero"
        onClick={(e) => {
          e.preventDefault()
          go('hero')
        }}
      >
        SS<span className="nav__brand-dot">.</span>
      </a>

      <nav className="nav__links" aria-label="Sections">
        {sections.map((s) => (
          <button
            key={s.id}
            className={`nav__link${active === s.id ? ' is-active' : ''}`}
            onClick={() => go(s.id)}
            onPointerEnter={() => play('hover')}
            aria-current={active === s.id ? 'true' : undefined}
          >
            {s.label}
          </button>
        ))}
      </nav>

      <div className="nav__right">
        <a
          className="nav__resume mono"
          href={profile.socials[0].href}
          target="_blank"
          rel="noreferrer"
          onPointerEnter={() => play('hover')}
        >
          GitHub ↗
        </a>
        <SoundToggle />
      </div>
    </header>
  )
}
