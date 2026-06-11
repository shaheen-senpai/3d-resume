import { useSound } from '../audio/SoundContext'
import './sound-toggle.css'

/** Persistent mute/unmute. Audio is OFF by default; this is the only opt-in. */
export function SoundToggle() {
  const { enabled, toggle } = useSound()

  return (
    <button
      className={`sound${enabled ? ' is-on' : ''}`}
      onClick={toggle}
      aria-pressed={enabled}
      aria-label={enabled ? 'Turn sound off' : 'Turn sound on'}
      title={enabled ? 'Sound on' : 'Sound off'}
    >
      <span className="sound__bars" aria-hidden="true">
        <i />
        <i />
        <i />
        <i />
      </span>
      <span className="sound__label mono">{enabled ? 'Sound' : 'Muted'}</span>
    </button>
  )
}
