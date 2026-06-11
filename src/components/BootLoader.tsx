import { useEffect, useRef, useState } from 'react'
import './boot.css'

type Line = { text: string; tag?: string; tone?: 'ok' | 'live' }

const LINES: Line[] = [
  { text: '$ ssh shaheen@core' },
  { text: '› authenticating', tag: 'ok', tone: 'ok' },
  { text: '› postgres://core:5432', tag: 'connected', tone: 'ok' },
  { text: '› running migrations [23/23]', tag: 'ok', tone: 'ok' },
  { text: '› booting services [5]', tag: 'ok', tone: 'ok' },
  { text: '› rails s -p 3000', tag: 'listening', tone: 'live' },
]

/**
 * Gamified backend boot sequence + an ENTER gate. The click is a real user
 * gesture, so it's also where audio is allowed to start later. Reduced-motion
 * users never see this — App skips straight to an online system.
 */
export function BootLoader({ onEnter }: { onEnter: () => void }) {
  const [shown, setShown] = useState(0)
  const [online, setOnline] = useState(false)
  const [leaving, setLeaving] = useState(false)
  const timers = useRef<number[]>([])

  useEffect(() => {
    LINES.forEach((_, i) => {
      timers.current.push(window.setTimeout(() => setShown(i + 1), 240 + i * 230))
    })
    timers.current.push(
      window.setTimeout(() => setOnline(true), 240 + LINES.length * 230 + 220),
    )
    return () => timers.current.forEach(clearTimeout)
  }, [])

  const enter = () => {
    if (leaving) return
    setLeaving(true)
    window.setTimeout(onEnter, 720)
  }

  // allow Enter key to trigger the gate once it's online
  useEffect(() => {
    if (!online) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Enter') enter()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [online])

  return (
    <div className={`boot${leaving ? ' boot--leaving' : ''}`} role="dialog" aria-label="System boot">
      <div className="boot__panel">
        <div className="boot__bar">
          <span className="boot__dot" />
          <span className="mono boot__title">shaheen.core</span>
        </div>
        <pre className="boot__log" aria-hidden="true">
          {LINES.slice(0, shown).map((l, i) => (
            <span className="boot__line" key={i}>
              <span className="boot__text">{l.text}</span>
              {l.tag && <span className={`boot__tag boot__tag--${l.tone}`}>{l.tag}</span>}
            </span>
          ))}
          {!online && shown >= LINES.length && <span className="boot__cursor">▋</span>}
        </pre>

        <div className={`boot__gate${online ? ' is-online' : ''}`}>
          <span className="boot__status mono">{online ? 'SYSTEM ONLINE' : 'INITIALIZING…'}</span>
          {online && (
            <button className="boot__enter" onClick={enter} autoFocus>
              <span>ENTER</span>
              <span className="boot__enter-key mono">↵</span>
            </button>
          )}
        </div>
      </div>
      <span className="visually-hidden" role="status">
        {online ? 'System online. Press Enter to begin.' : 'System initializing.'}
      </span>
    </div>
  )
}
