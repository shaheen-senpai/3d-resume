import { useMemo, useRef } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import * as THREE from 'three'
import { sceneState } from './sceneState'
import { getShape, getEdgesCached, NODE_COUNT, type ShapeId } from './shapes'

const easeOutExpo = (t: number) => (t >= 1 ? 1 : 1 - Math.pow(2, -10 * t))

const COLOR_A = new THREE.Color('#4d7bff') // cobalt
const COLOR_B = new THREE.Color('#ff45a8') // magenta
const LINE_COLOR = new THREE.Color('#5b8cff')

const PACKET_COUNT = 44
const MORPH_DURATION = 1.25

/**
 * The Data-Core: a node-graph that morphs between backend structures. Node
 * positions lerp on the CPU (so edges, packets and picking all stay in sync),
 * kNN edges cross-fade across the midpoint of each morph, and light packets
 * travel the edges like live queries.
 */
export function DataCore({ reducedMotion = false }: { reducedMotion?: boolean }) {
  const group = useRef<THREE.Group>(null)
  const pointsRef = useRef<THREE.Points>(null)
  const linesRef = useRef<THREE.LineSegments>(null)
  const packetsRef = useRef<THREE.Points>(null)

  const { gl } = useThree()
  const dpr = gl.getPixelRatio()

  const state = useMemo(() => {
    const count = NODE_COUNT
    const from = getShape('scatter').slice()
    const current = from.slice()
    const to = getShape('scatter').slice()
    const seeds = new Float32Array(count)
    for (let i = 0; i < count; i++) seeds[i] = (Math.sin(i * 12.9898) * 43758.5453) % 1
    // warm all edge sets so the first morph never hitches
    const SHAPES: ShapeId[] = ['scatter', 'network', 'table', 'btree', 'pipeline', 'monogram']
    SHAPES.forEach((s) => getEdgesCached(s))
    return {
      count,
      from,
      current,
      to,
      seeds,
      morphT: 1,
      activeShape: 'scatter' as ShapeId,
      edgesOld: getEdgesCached('scatter'),
      edgesNew: getEdgesCached('scatter'),
      swapped: true,
      packets: Array.from({ length: PACKET_COUNT }, (_, i) => ({
        edge: (i * 7) % 1,
        t: (i / PACKET_COUNT) % 1,
        speed: 0.35 + (i % 5) * 0.12,
        ei: i,
      })),
      rotX: 0,
      rotY: 0,
    }
  }, [])

  // geometries
  const pointsGeo = useMemo(() => {
    const g = new THREE.BufferGeometry()
    g.setAttribute('position', new THREE.BufferAttribute(state.current, 3))
    g.setAttribute('aSeed', new THREE.BufferAttribute(state.seeds, 1))
    return g
  }, [state])

  const linesGeo = useMemo(() => {
    const g = new THREE.BufferGeometry()
    const maxEdges = 2200
    g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(maxEdges * 2 * 3), 3))
    g.setDrawRange(0, 0)
    return g
  }, [])

  const packetsGeo = useMemo(() => {
    const g = new THREE.BufferGeometry()
    g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(PACKET_COUNT * 3), 3))
    return g
  }, [])

  const pointsMat = useMemo(
    () =>
      new THREE.ShaderMaterial({
        uniforms: {
          uSize: { value: 6.2 },
          uScale: { value: 20 * dpr },
          uColorA: { value: COLOR_A },
          uColorB: { value: COLOR_B },
          uTime: { value: 0 },
        },
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        vertexShader: `
          uniform float uSize; uniform float uScale; uniform float uTime;
          attribute float aSeed;
          varying float vGlow;
          varying float vTwinkle;
          void main(){
            vec4 mv = modelViewMatrix * vec4(position, 1.0);
            // each node breathes/twinkles on its own phase — never frozen
            float tw = 0.62 + 0.38 * sin(uTime * 1.6 + aSeed * 42.0);
            gl_PointSize = uSize * (uScale / -mv.z) * (0.5 + 0.8 * aSeed) * tw;
            vGlow = 0.5 + 0.5 * sin(aSeed * 6.2831);
            vTwinkle = tw;
            gl_Position = projectionMatrix * mv;
          }
        `,
        fragmentShader: `
          uniform vec3 uColorA; uniform vec3 uColorB;
          varying float vGlow;
          varying float vTwinkle;
          void main(){
            vec2 d = gl_PointCoord - 0.5;
            float r = length(d);
            if (r > 0.5) discard;
            float core = smoothstep(0.5, 0.0, r);
            // tight bright pin-point so dense regions read as discrete nodes
            float a = pow(core, 1.7) * (0.5 + 0.4 * vTwinkle);
            vec3 c = mix(uColorA, uColorB, vGlow);
            gl_FragColor = vec4(c, a);
          }
        `,
      }),
    [dpr],
  )

  const linesMat = useMemo(
    () =>
      new THREE.LineBasicMaterial({
        color: LINE_COLOR,
        transparent: true,
        opacity: 0.22,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      }),
    [],
  )

  const packetsMat = useMemo(
    () =>
      new THREE.ShaderMaterial({
        uniforms: { uSize: { value: 17 }, uScale: { value: 20 * dpr } },
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        vertexShader: `
          uniform float uSize; uniform float uScale;
          void main(){
            vec4 mv = modelViewMatrix * vec4(position, 1.0);
            gl_PointSize = uSize * (uScale / -mv.z);
            gl_Position = projectionMatrix * mv;
          }
        `,
        fragmentShader: `
          void main(){
            vec2 d = gl_PointCoord - 0.5;
            float r = length(d);
            if (r > 0.5) discard;
            float a = smoothstep(0.5, 0.0, r);
            vec3 c = mix(vec3(0.7,0.85,1.0), vec3(1.0,0.4,0.8), 0.5);
            gl_FragColor = vec4(c, a);
          }
        `,
      }),
    [dpr],
  )

  const startMorph = (target: ShapeId) => {
    state.from.set(state.current)
    state.to.set(getShape(target))
    state.morphT = 0
    state.edgesOld = state.edgesNew
    state.edgesNew = getEdgesCached(target)
    state.swapped = false
    state.activeShape = target
  }

  useFrame((_, delta) => {
    const d = Math.min(delta, 0.05)
    const s = state
    const calm = reducedMotion

    // keep the nodes twinkling every frame, independent of scroll
    pointsMat.uniforms.uTime.value += d

    // detect a requested shape change
    if (sceneState.shapeId !== s.activeShape && s.morphT >= 1) {
      startMorph(sceneState.shapeId)
    }

    // advance morph
    if (s.morphT < 1) {
      s.morphT = Math.min(1, s.morphT + d / MORPH_DURATION)
      const e = easeOutExpo(s.morphT)
      const cur = s.current
      const from = s.from
      const to = s.to
      for (let i = 0; i < cur.length; i++) cur[i] = from[i] + (to[i] - from[i]) * e
      // swap adjacency at the midpoint, when the cloud is most diffuse
      if (!s.swapped && e >= 0.5) s.swapped = true
      pointsGeo.attributes.position.needsUpdate = true
    }

    // edges in play (cross-fade by dipping opacity near the midpoint)
    const edges = s.swapped ? s.edgesNew : s.edgesOld
    const morphing = s.morphT < 1
    const dip = morphing ? Math.abs(easeOutExpo(s.morphT) - 0.5) * 2 : 1
    linesMat.opacity = 0.1 + 0.16 * dip

    // rebuild line vertices from current node positions
    const lp = linesGeo.attributes.position.array as Float32Array
    const cur = s.current
    const edgeCount = Math.min(edges.length / 2, 2200)
    for (let k = 0; k < edgeCount; k++) {
      const a = edges[k * 2]
      const b = edges[k * 2 + 1]
      const o = k * 6
      lp[o] = cur[a * 3]
      lp[o + 1] = cur[a * 3 + 1]
      lp[o + 2] = cur[a * 3 + 2]
      lp[o + 3] = cur[b * 3]
      lp[o + 4] = cur[b * 3 + 1]
      lp[o + 5] = cur[b * 3 + 2]
    }
    linesGeo.setDrawRange(0, edgeCount * 2)
    linesGeo.attributes.position.needsUpdate = true

    // packets travel along active edges
    const pp = packetsGeo.attributes.position.array as Float32Array
    let activity = 0
    for (let i = 0; i < s.packets.length; i++) {
      const pk = s.packets[i]
      pk.t += d * pk.speed * (calm ? 0.5 : 1.1)
      if (pk.t >= 1) {
        pk.t = 0
        pk.ei = (pk.ei * 1103515245 + 12345) & 0x7fffffff
        activity++
      }
      const eIndex = pk.ei % Math.max(1, edgeCount)
      const a = edges[eIndex * 2]
      const b = edges[eIndex * 2 + 1]
      const t = pk.t
      const o = i * 3
      pp[o] = cur[a * 3] + (cur[b * 3] - cur[a * 3]) * t
      pp[o + 1] = cur[a * 3 + 1] + (cur[b * 3 + 1] - cur[a * 3 + 1]) * t
      pp[o + 2] = cur[a * 3 + 2] + (cur[b * 3 + 2] - cur[a * 3 + 2]) * t
    }
    packetsGeo.attributes.position.needsUpdate = true
    sceneState.pulse += (activity - sceneState.pulse * 0.5) * 0.1

    // rotation: auto-spin + drag inertia + cursor parallax
    if (group.current) {
      s.rotY += sceneState.spinVY
      s.rotX += sceneState.spinVX
      sceneState.spinVY *= 0.92
      sceneState.spinVX *= 0.92
      // continuous, clearly-visible auto-spin (calmer under reduced motion)
      s.rotY += d * (calm ? 0.08 : 0.26)
      const targetTiltX = calm ? 0 : sceneState.pointerY * 0.18
      const targetTiltY = calm ? 0 : sceneState.pointerX * 0.28
      group.current.rotation.y +=
        (s.rotY + targetTiltY - group.current.rotation.y) * (1 - Math.pow(0.0001, d))
      group.current.rotation.x = THREE.MathUtils.clamp(
        group.current.rotation.x + (s.rotX + targetTiltX - group.current.rotation.x) * (1 - Math.pow(0.0001, d)),
        -0.9,
        0.9,
      )
      // gentle scale pulse late in the page
      const sc = 1 + Math.max(0, sceneState.progress - 0.55) * 0.18
      group.current.scale.setScalar(group.current.scale.x + (sc - group.current.scale.x) * 0.05)
    }
  })

  return (
    <group ref={group}>
      <points ref={pointsRef} geometry={pointsGeo} material={pointsMat} />
      <lineSegments ref={linesRef} geometry={linesGeo} material={linesMat} />
      <points ref={packetsRef} geometry={packetsGeo} material={packetsMat} />
    </group>
  )
}
