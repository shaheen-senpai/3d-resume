import { createContext, useCallback, useContext, useMemo, useRef, useState } from 'react'
import type { ReactNode } from 'react'
import { SoundEngine } from './SoundEngine'

type Cue = 'hover' | 'select' | 'reveal'

type SoundApi = {
  enabled: boolean
  toggle: () => void
  play: (cue: Cue) => void
}

const SoundCtx = createContext<SoundApi | null>(null)

export function SoundProvider({ children }: { children: ReactNode }) {
  const engineRef = useRef<SoundEngine | null>(null)
  const [enabled, setEnabled] = useState(false)

  const getEngine = useCallback(() => {
    if (!engineRef.current) engineRef.current = new SoundEngine()
    return engineRef.current
  }, [])

  const toggle = useCallback(() => {
    const engine = getEngine()
    if (engine.enabled) {
      engine.disable()
      setEnabled(false)
    } else {
      void engine.enable()
      setEnabled(true)
    }
  }, [getEngine])

  const play = useCallback(
    (cue: Cue) => {
      engineRef.current?.play(cue)
    },
    [],
  )

  const api = useMemo<SoundApi>(() => ({ enabled, toggle, play }), [enabled, toggle, play])

  return <SoundCtx.Provider value={api}>{children}</SoundCtx.Provider>
}

export function useSound(): SoundApi {
  const ctx = useContext(SoundCtx)
  if (!ctx) throw new Error('useSound must be used within SoundProvider')
  return ctx
}
