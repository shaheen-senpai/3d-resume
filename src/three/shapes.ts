// Target layouts for the Data-Core. Each backend structure is expressed as a
// set of node positions for the SAME node count, so the core can morph between
// them by lerping positions. A deterministic PRNG keeps layouts stable across
// renders (Math.random is unavailable in some sandboxes and would also make the
// morph jitter between frames).

export type ShapeId =
  | 'scatter'
  | 'network'
  | 'table'
  | 'btree'
  | 'pipeline'
  | 'monogram'

export const NODE_COUNT = 460

// tiny seeded PRNG (mulberry32)
function rng(seed: number) {
  let s = seed >>> 0
  return () => {
    s += 0x6d2b79f5
    let t = s
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

const TAU = Math.PI * 2

type Vec = [number, number, number]
type Builder = (n: number) => Float32Array

function pack(points: Vec[]): Float32Array {
  const arr = new Float32Array(points.length * 3)
  for (let i = 0; i < points.length; i++) {
    arr[i * 3] = points[i][0]
    arr[i * 3 + 1] = points[i][1]
    arr[i * 3 + 2] = points[i][2]
  }
  return arr
}

// loose spherical cloud — raw, unstructured data
const scatter: Builder = (n) => {
  const r = rng(1)
  const pts: Vec[] = []
  for (let i = 0; i < n; i++) {
    const u = r() * 2 - 1
    const a = r() * TAU
    const rad = 1.6 + Math.pow(r(), 0.5) * 1.5
    const s = Math.sqrt(1 - u * u)
    pts.push([Math.cos(a) * s * rad, u * rad * 1.05, Math.sin(a) * s * rad])
  }
  return pack(pts)
}

// fibonacci sphere shell with a few inner nodes — a distributed network
const network: Builder = (n) => {
  const r = rng(2)
  const pts: Vec[] = []
  const golden = Math.PI * (3 - Math.sqrt(5))
  const shell = Math.floor(n * 0.82)
  const R = 2.25
  for (let i = 0; i < shell; i++) {
    const y = 1 - (i / (shell - 1)) * 2
    const rad = Math.sqrt(1 - y * y)
    const theta = golden * i
    const j = 0.04
    pts.push([
      Math.cos(theta) * rad * R + (r() - 0.5) * j,
      y * R + (r() - 0.5) * j,
      Math.sin(theta) * rad * R + (r() - 0.5) * j,
    ])
  }
  for (let i = shell; i < n; i++) {
    const u = r() * 2 - 1
    const a = r() * TAU
    const rad = r() * 1.1
    const s = Math.sqrt(1 - u * u)
    pts.push([Math.cos(a) * s * rad, u * rad, Math.sin(a) * s * rad])
  }
  return pack(pts)
}

// rows × cols lattice with grouped rows and a little depth — a database table
const table: Builder = (n) => {
  const r = rng(3)
  const cols = 24
  const rows = Math.ceil(n / cols)
  const pts: Vec[] = []
  const w = 4.6
  const h = 4.4
  for (let i = 0; i < n; i++) {
    const col = i % cols
    const row = Math.floor(i / cols)
    const x = (col / (cols - 1) - 0.5) * w
    // group every 4 rows with a small gap so it reads as records
    const gap = Math.floor(row / 4) * 0.12
    const y = (row / (rows - 1) - 0.5) * h + gap - 0.18
    const z = (r() - 0.5) * 0.18
    pts.push([x, -y, z])
  }
  return pack(pts)
}

// layered branching tree — a B-tree / index structure
const btree: Builder = (n) => {
  const r = rng(4)
  const pts: Vec[] = []
  const levels = 6
  const branch = 3
  // nodes per level: 1,3,9,27,81,243 ... scaled to fit n
  const counts: number[] = []
  let total = 0
  for (let l = 0; l < levels; l++) {
    const c = Math.pow(branch, l)
    counts.push(c)
    total += c
  }
  const scale = n / total
  const top = 2.6
  const levelH = 5.2 / (levels - 1)
  let placed = 0
  for (let l = 0; l < levels && placed < n; l++) {
    const c = Math.max(1, Math.round(counts[l] * scale))
    const spread = 0.6 + l * 0.95
    for (let i = 0; i < c && placed < n; i++) {
      const x = c === 1 ? 0 : (i / (c - 1) - 0.5) * spread * 2
      const y = top - l * levelH
      const z = (r() - 0.5) * 0.5 + Math.sin(i * 1.7) * 0.25
      pts.push([x, y, z])
      placed++
    }
  }
  while (placed < n) {
    pts.push([(r() - 0.5) * 4, -2.6 + (r() - 0.5) * 0.4, (r() - 0.5) * 0.5])
    placed++
  }
  return pack(pts)
}

// double helix flowing along Y — a data pipeline / stream
const pipeline: Builder = (n) => {
  const r = rng(5)
  const pts: Vec[] = []
  const turns = 4.2
  const H = 5.4
  const radius = 1.5
  for (let i = 0; i < n; i++) {
    const t = i / (n - 1)
    const strand = i % 2
    const ang = t * turns * TAU + strand * Math.PI
    const y = (t - 0.5) * H
    const rad = radius + (r() - 0.5) * 0.12
    pts.push([Math.cos(ang) * rad, -y, Math.sin(ang) * rad])
  }
  return pack(pts)
}

// points sampled along an "S" path with thickness — the monogram, system at rest
const monogram: Builder = (n) => {
  const r = rng(6)
  const pts: Vec[] = []
  // S as two stacked arcs
  for (let i = 0; i < n; i++) {
    const t = i / (n - 1) // 0..1 along the S
    // parametric S: top arc (0-0.5) and bottom arc (0.5-1)
    let x: number, y: number
    if (t < 0.5) {
      const a = (t / 0.5) * Math.PI * 1.25 + Math.PI * 0.5
      x = Math.cos(a) * 1.05 + 0.0
      y = Math.sin(a) * 1.05 + 1.15
    } else {
      const a = ((t - 0.5) / 0.5) * Math.PI * 1.25 + Math.PI * 1.5
      x = Math.cos(a) * 1.05 + 0.0
      y = Math.sin(a) * 1.05 - 1.15
    }
    const jitter = 0.16
    pts.push([
      x * 1.5 + (r() - 0.5) * jitter,
      y * 1.35 + (r() - 0.5) * jitter,
      (r() - 0.5) * 0.5,
    ])
  }
  return pack(pts)
}

const builders: Record<ShapeId, Builder> = {
  scatter,
  network,
  table,
  btree,
  pipeline,
  monogram,
}

const cache = new Map<ShapeId, Float32Array>()

export function getShape(id: ShapeId): Float32Array {
  let s = cache.get(id)
  if (!s) {
    s = builders[id](NODE_COUNT)
    cache.set(id, s)
  }
  return s
}

/**
 * k-nearest-neighbour edges for a layout. Computed once per shape (O(n²)),
 * never per frame. Returns flat index pairs [i0,j0, i1,j1, ...].
 */
export function getEdges(id: ShapeId, k = 2): Uint16Array {
  const pos = getShape(id)
  const n = NODE_COUNT
  const seen = new Set<number>()
  const pairs: number[] = []
  const dist2 = (a: number, b: number) => {
    const dx = pos[a * 3] - pos[b * 3]
    const dy = pos[a * 3 + 1] - pos[b * 3 + 1]
    const dz = pos[a * 3 + 2] - pos[b * 3 + 2]
    return dx * dx + dy * dy + dz * dz
  }
  // subsample candidates for speed on the inner loop where layouts are large
  for (let i = 0; i < n; i++) {
    const best: { j: number; d: number }[] = []
    for (let j = 0; j < n; j++) {
      if (i === j) continue
      const d = dist2(i, j)
      if (best.length < k) {
        best.push({ j, d })
        best.sort((a, b) => a.d - b.d)
      } else if (d < best[k - 1].d) {
        best[k - 1] = { j, d }
        best.sort((a, b) => a.d - b.d)
      }
    }
    for (const { j } of best) {
      const key = i < j ? i * n + j : j * n + i
      if (seen.has(key)) continue
      seen.add(key)
      pairs.push(i, j)
    }
  }
  return Uint16Array.from(pairs)
}

const edgeCache = new Map<ShapeId, Uint16Array>()
export function getEdgesCached(id: ShapeId): Uint16Array {
  let e = edgeCache.get(id)
  if (!e) {
    e = getEdges(id)
    edgeCache.set(id, e)
  }
  return e
}
