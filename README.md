# Shaheen Siddique — Portfolio

A dark, gamified, scroll-driven portfolio for Shaheen Siddique N (Software
Developer, KeyValue Software Systems). The centerpiece is the **Data-Core**: a
node-graph that morphs between backend structures as you scroll — a distributed
service mesh, a relational table, a B-tree index, a stream pipeline, the
monogram at rest. Each section, and each project, reshapes it.

You boot the system through a gamified backend log (`ssh`, postgres, migrations,
`rails s -p 3000`), then explore. Projects open as focused "levels" where the
core reshapes into that project's architecture. A diegetic HUD reports the live
structure, a faux queries/sec, and uptime.

## Stack

- **Vite + React + TypeScript**
- **three.js / @react-three/fiber** — the Data-Core morph system (custom shaders,
  CPU position-lerp, kNN edges, query packets), lazy-loaded
- **GSAP (ScrollTrigger) + Lenis** — smooth scroll and entrance choreography
- **Web Audio API** — synthesized ambient bed + UI cues (no audio files)
- **Hash routing** — project deep-dive levels, shareable + back-button friendly

## How the Data-Core works

`src/three/shapes.ts` defines each backend structure as node positions for a
fixed node count. `DataCore.tsx` lerps positions on the CPU so edges, packets,
and the morph all stay in sync. `MorphDriver.tsx` watches `data-shape`
attributes on sections/projects and points the core at whatever is centered.

## Develop

```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # typecheck + production build to dist/
npm run preview  # preview the production build
```

## Deploy

Static output in `dist/`. Works on any static host.

- **Vercel** — import the repo; it auto-detects Vite (`npm run build` → `dist`). No config needed.
- **Netlify** — `netlify.toml` is included (build `npm run build`, publish `dist`).

## Accessibility & resilience

- `prefers-reduced-motion` is honored end to end: the boot gate is skipped, no
  smooth-scroll hijack, no entrance animation, and the Data-Core is replaced by
  a static node-graph constellation.
- Content is visible by default — reveals only *enhance* it, never gate it.
- Sound is **off by default** with a persistent toggle; nothing autoplays.
- The 3D scene degrades to a static fallback when WebGL is unavailable.
- Keyboard-navigable throughout: boot gate accepts Enter, levels close on Escape
  with focus management, skip link, and visible focus states.
- Project levels are hash-routed, so they're shareable and survive a deep-link
  (boot is bypassed when you land directly on `#/work/<id>`).

## Filling in the case studies

The two KeyValue engagements in `src/data/content.ts` are marked
`placeholder: true` and render with a **“To fill”** badge. Replace the
`name`, `blurb`, `problem`, `approach`, `outcome`, and `stack` fields with the
real story and remove the `placeholder` flag — the badge and draft styling
disappear automatically.
