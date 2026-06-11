import { profile } from '../data/content'
import { Reveal } from '../components/Reveal'
import { useSound } from '../audio/SoundContext'
import './contact.css'

export function Contact() {
  const { play } = useSound()

  return (
    <section id="contact" className="section contact" data-shape="monogram">
      <div className="shell">
        <Reveal as="div" className="contact__inner" stagger y={30}>
          <span className="eyebrow">Contact</span>
          <h2 className="contact__title">
            Got something worth building?
            <a
              className="contact__mail"
              href={`mailto:${profile.email}`}
              onPointerEnter={() => play('hover')}
              onClick={() => play('select')}
            >
              Let’s talk.
            </a>
          </h2>

          <ul className="contact__links">
            {profile.socials.map((s) => (
              <li key={s.label}>
                <a
                  href={s.href}
                  target={s.href.startsWith('http') ? '_blank' : undefined}
                  rel="noreferrer"
                  onPointerEnter={() => play('hover')}
                >
                  <span className="contact__link-label mono">{s.label}</span>
                  <span className="contact__link-handle">{s.handle}</span>
                  <span className="contact__link-arrow" aria-hidden="true">
                    ↗
                  </span>
                </a>
              </li>
            ))}
          </ul>
        </Reveal>

        <footer className="footer">
          <span className="mono">© {profile.fullName}</span>
          <span className="mono">{profile.location}</span>
          <span className="mono">Built with React · Three.js · GSAP</span>
        </footer>
      </div>
    </section>
  )
}
