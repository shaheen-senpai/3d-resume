import type { ShapeId } from '../three/shapes'

// Which structure the Data-Core settles into for each top-level section.
// Work is driven per-project (see content.ts `shape`), so it isn't here.
export const sectionShape: Record<string, ShapeId> = {
  hero: 'network',
  about: 'network',
  arc: 'btree',
  contact: 'monogram',
}

// Diegetic readout for the status HUD — what the current structure "is".
export const structureMeta: Record<ShapeId, { name: string; note: string }> = {
  scatter: { name: 'raw_ingest', note: 'unstructured input' },
  network: { name: 'service_mesh', note: 'distributed nodes' },
  table: { name: 'relational_store', note: 'rows · columns · indexes' },
  btree: { name: 'btree_index', note: 'O(log n) lookups' },
  pipeline: { name: 'stream_pipeline', note: 'ingest → transform → serve' },
  monogram: { name: 'shaheen.core', note: 'system at rest' },
}
