import { lazy, Suspense, useEffect, useMemo, useState } from 'react'
import { useReducedMotion } from './hooks/useReducedMotion'
import { useSmoothScroll } from './hooks/useSmoothScroll'
import { useHashRoute } from './hooks/useHashRoute'
import { BootLoader } from './components/BootLoader'
import { Nav } from './components/Nav'
import { ScrollProgress } from './components/ScrollProgress'
import { MorphDriver } from './components/MorphDriver'
import { StatusHUD } from './components/StatusHUD'
import { sceneState } from './three/sceneState'
import { projects } from './data/content'
import { Hero } from './sections/Hero'
import { About } from './sections/About'
import { Arc } from './sections/Arc'
import { Work } from './sections/Work'
import { Contact } from './sections/Contact'
import { ProjectLevel } from './sections/ProjectLevel'
import './App.css'

// Defer the Three.js bundle so it never blocks first paint.
const Scene = lazy(() => import('./three/Scene').then((m) => ({ default: m.Scene })))

export function App() {
  const reducedMotion = useReducedMotion()
  const route = useHashRoute()
  const deepLinked = route.startsWith('/work/')

  // reduced-motion or a deep-link skips the boot gate
  const [ready, setReady] = useState(reducedMotion || deepLinked)

  const activeProject = useMemo(() => {
    const m = route.match(/^\/work\/(.+)$/)
    if (!m) return null
    const i = projects.findIndex((p) => p.id === m[1])
    return i >= 0 ? { project: projects[i], index: i } : null
  }, [route])

  useSmoothScroll(!reducedMotion && ready && !activeProject)

  useEffect(() => {
    if ('scrollRestoration' in history) history.scrollRestoration = 'manual'
    if (!activeProject) window.scrollTo(0, 0)
  }, [])

  useEffect(() => {
    if (ready) sceneState.live = true
  }, [ready])

  useEffect(() => {
    document.body.style.overflow = ready ? '' : 'hidden'
    return () => {
      document.body.style.overflow = ''
    }
  }, [ready])

  const showBoot = !reducedMotion && !ready

  return (
    <>
      <a className="skip-link" href="#about">
        Skip to content
      </a>

      {showBoot && <BootLoader onEnter={() => setReady(true)} />}

      <Suspense fallback={null}>
        <Scene reducedMotion={reducedMotion} />
      </Suspense>
      <ScrollProgress />
      {ready && <MorphDriver />}
      {ready && <StatusHUD reducedMotion={reducedMotion} />}
      <Nav />

      <main id="main">
        <Hero ready={ready} reducedMotion={reducedMotion} />
        <About />
        <Arc />
        <Work />
        <Contact />
      </main>

      {activeProject && (
        <ProjectLevel project={activeProject.project} index={activeProject.index} />
      )}
    </>
  )
}
