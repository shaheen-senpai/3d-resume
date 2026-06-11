import { Suspense, useEffect, useState } from 'react'
import { Canvas } from '@react-three/fiber'
import { DataCore } from './DataCore'
import { bindPointer } from './sceneState'
import { useDragSpin } from './useDragSpin'
import { hasWebGL } from './webgl'
import './scene.css'

/**
 * Fixed full-viewport stage behind the content. Renders the live Data-Core
 * when WebGL is available and motion is allowed; otherwise a static node
 * constellation fallback so the page never ships with an empty hole.
 */
export function Scene({ reducedMotion }: { reducedMotion: boolean }) {
  const [webgl, setWebgl] = useState(true)

  useEffect(() => {
    setWebgl(hasWebGL())
  }, [])

  // Render the live core whenever WebGL works. Reduced motion only *calms* it
  // (slower spin, no pointer parallax) — it never falls back to a dead graph.
  useEffect(() => {
    if (!webgl || reducedMotion) return
    return bindPointer()
  }, [webgl, reducedMotion])

  useDragSpin(webgl && !reducedMotion)

  return (
    <div className="scene" aria-hidden="true">
      <div className="scene__glow" />
      {webgl ? (
        <Canvas
          className="scene__canvas"
          dpr={[1, 1.8]}
          gl={{ antialias: true, alpha: true, powerPreference: 'high-performance' }}
          camera={{ position: [0, 0, 11], fov: 38 }}
        >
          <Suspense fallback={null}>
            <DataCore reducedMotion={reducedMotion} />
          </Suspense>
        </Canvas>
      ) : (
        <ConstellationFallback />
      )}
      <div className="scene__grain" />
    </div>
  )
}

/** Static node-graph echo of the Data-Core for reduced-motion / no-WebGL. */
function ConstellationFallback() {
  // deterministic fibonacci-ish ring of nodes with a few chords
  const N = 26
  const nodes = Array.from({ length: N }, (_, i) => {
    const a = (i / N) * Math.PI * 2 + (i % 3) * 0.4
    const r = 30 + ((i * 37) % 13)
    return { x: 50 + Math.cos(a) * r, y: 50 + Math.sin(a) * r * 0.96 }
  })
  const edges: [number, number][] = []
  for (let i = 0; i < N; i++) edges.push([i, (i + 1) % N], [i, (i + 7) % N])

  return (
    <div className="scene__fallback">
      <svg viewBox="0 0 100 100" preserveAspectRatio="xMidYMid meet" aria-hidden="true">
        <g stroke="oklch(0.6 0.14 252 / 0.4)" strokeWidth="0.18">
          {edges.map(([a, b], i) => (
            <line key={i} x1={nodes[a].x} y1={nodes[a].y} x2={nodes[b].x} y2={nodes[b].y} />
          ))}
        </g>
        {nodes.map((n, i) => (
          <circle
            key={i}
            cx={n.x}
            cy={n.y}
            r={i % 5 === 0 ? 1.1 : 0.7}
            fill={i % 2 ? 'oklch(0.7 0.18 250)' : 'oklch(0.68 0.2 350)'}
          />
        ))}
      </svg>
    </div>
  )
}
