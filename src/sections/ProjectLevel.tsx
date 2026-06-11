import { useEffect, useRef } from 'react'
import type { Project } from '../data/content'
import { structureMeta } from '../data/morph'
import { sceneState } from '../three/sceneState'
import { closeRoute } from '../hooks/useHashRoute'
import { useSound } from '../audio/SoundContext'
import './level.css'

/**
 * A focused "level" for one project: the Data-Core reshapes into that project's
 * structure and the full case study takes over the screen. Hash-routed, so the
 * URL is shareable and the back button works.
 */
export function ProjectLevel({ project, index }: { project: Project; index: number }) {
  const headingRef = useRef<HTMLHeadingElement>(null)
  const prevShape = useRef(sceneState.shapeId)
  const { play } = useSound()

  useEffect(() => {
    const returnFocus = document.activeElement as HTMLElement | null
    prevShape.current = sceneState.shapeId
    sceneState.shapeId = project.shape
    play('select')

    // lock the page behind the level
    const { body } = document
    const prevOverflow = body.style.overflow
    body.style.overflow = 'hidden'

    headingRef.current?.focus()

    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') closeRoute()
    }
    window.addEventListener('keydown', onKey)

    return () => {
      window.removeEventListener('keydown', onKey)
      body.style.overflow = prevOverflow
      sceneState.shapeId = prevShape.current
      returnFocus?.focus?.()
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [project.id])

  const meta = structureMeta[project.shape]

  return (
    <div className="level" role="dialog" aria-modal="true" aria-label={`${project.name} — case study`}>
      <div className="level__scrim" />
      <div className="level__inner">
        <button
          className="level__back mono"
          onClick={() => {
            play('hover')
            closeRoute()
          }}
        >
          ← back to index
        </button>

        <div className="level__tag mono">
          <span>level · {String(index + 1).padStart(2, '0')}</span>
          <span className="level__struct">structure: {meta.name}</span>
        </div>

        <h1 className="level__title" ref={headingRef} tabIndex={-1}>
          {project.name}
        </h1>
        <p className="level__kind mono">
          {project.kind} · {project.year}
        </p>

        {project.placeholder && (
          <p className="level__draft mono">
            ⚑ Scaffold — fill this case study in <code>src/data/content.ts</code>.
          </p>
        )}

        <p className="level__arch">{project.architecture}</p>

        <dl className="level__rows">
          <Row label="Problem" value={project.problem} draft={project.placeholder} />
          <Row label="Approach" value={project.approach} draft={project.placeholder} />
          <Row label="Outcome" value={project.outcome} draft={project.placeholder} />
        </dl>

        <div className="level__foot">
          <ul className="level__stack">
            {project.stack.map((s) => (
              <li key={s}>{s}</li>
            ))}
          </ul>
          {project.href && (
            <a
              className="level__repo mono"
              href={project.href}
              target="_blank"
              rel="noreferrer"
              onPointerEnter={() => play('hover')}
            >
              View repo ↗
            </a>
          )}
        </div>
      </div>
    </div>
  )
}

function Row({ label, value, draft }: { label: string; value: string; draft?: boolean }) {
  return (
    <div className={`level__row${draft ? ' is-draft' : ''}`}>
      <dt className="mono">{label}</dt>
      <dd>{value}</dd>
    </div>
  )
}
