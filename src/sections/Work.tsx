import { projects, skills } from '../data/content'
import { Reveal } from '../components/Reveal'
import { useSound } from '../audio/SoundContext'
import { structureMeta } from '../data/morph'
import './work.css'

export function Work() {
  const { play } = useSound()

  return (
    <section id="work" className="section work">
      <div className="shell">
        <div className="section-head" data-shape="table">
          <span className="eyebrow">Selected work</span>
          <h2>Things I’ve shipped, and the thinking under them.</h2>
          <p className="work__hint mono">
            Each project reshapes the core. Open a level to step inside one.
          </p>
        </div>

        <div className="work__list">
          {projects.map((p, i) => (
            <Reveal as="div" key={p.id} y={32} dataShape={p.shape}>
              <details
                className={`case${p.placeholder ? ' case--draft' : ''}`}
                onToggle={(e) => {
                  if ((e.currentTarget as HTMLDetailsElement).open) play('select')
                }}
              >
                <summary className="case__summary" onPointerEnter={() => play('hover')}>
                  <span className="case__index mono">{String(i + 1).padStart(2, '0')}</span>
                  <span className="case__head">
                    <span className="case__name">{p.name}</span>
                    <span className="case__kind mono">{p.kind}</span>
                  </span>
                  <span className="case__struct mono" aria-hidden="true">
                    {structureMeta[p.shape].name}
                  </span>
                  <span className="case__year mono">{p.year}</span>
                  {p.placeholder && <span className="case__badge mono">To fill</span>}
                  <span className="case__chevron" aria-hidden="true" />
                </summary>

                <div className="case__detail">
                  <p className="case__blurb">{p.blurb}</p>

                  <div className="case__rows">
                    <Row label="Problem" value={p.problem} draft={p.placeholder} />
                    <Row label="Approach" value={p.approach} draft={p.placeholder} />
                    <Row label="Outcome" value={p.outcome} draft={p.placeholder} />
                  </div>

                  <div className="case__foot">
                    <ul className="case__stack">
                      {p.stack.map((s) => (
                        <li key={s}>{s}</li>
                      ))}
                    </ul>
                    <div className="case__actions">
                      <a
                        className="case__enter mono"
                        href={`#/work/${p.id}`}
                        onPointerEnter={() => play('hover')}
                        onClick={() => play('select')}
                      >
                        Enter level →
                      </a>
                      {p.href && (
                        <a
                          className="case__link mono"
                          href={p.href}
                          target="_blank"
                          rel="noreferrer"
                          onPointerEnter={() => play('hover')}
                        >
                          Repo ↗
                        </a>
                      )}
                    </div>
                  </div>
                </div>
              </details>
            </Reveal>
          ))}
        </div>

        <Reveal as="div" className="stack" dataShape="network">
          <span className="eyebrow">The toolkit</span>
          <div className="stack__grid">
            {skills.map((g) => (
              <div className="stack__group" key={g.label}>
                <h3 className="stack__label mono">{g.label}</h3>
                <ul>
                  {g.items.map((it) => (
                    <li key={it}>{it}</li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </Reveal>
      </div>
    </section>
  )
}

function Row({ label, value, draft }: { label: string; value: string; draft?: boolean }) {
  return (
    <div className={`case__row${draft ? ' is-draft' : ''}`}>
      <span className="case__row-label mono">{label}</span>
      <p className="case__row-value">{value}</p>
    </div>
  )
}
