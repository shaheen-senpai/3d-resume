import { timeline } from '../data/content'
import { Reveal } from '../components/Reveal'
import './arc.css'

export function Arc() {
  return (
    <section id="arc" className="section arc" data-shape="btree">
      <div className="shell">
        <div className="section-head">
          <span className="eyebrow">The arc</span>
          <h2>From contest problems to production systems.</h2>
        </div>

        <ol className="arc__list">
          {timeline.map((e, i) => (
            <Reveal as="li" key={e.year + e.title} className="arc__item" y={36}>
              <div className="arc__year mono">{e.year}</div>
              <div className="arc__rail" aria-hidden="true">
                <span className="arc__node" />
              </div>
              <div className="arc__body">
                <h3 className="arc__title">{e.title}</h3>
                <p className="arc__org mono">{e.org}</p>
                <p className="arc__desc">{e.body}</p>
                <ul className="arc__tags">
                  {e.tags.map((t) => (
                    <li key={t}>{t}</li>
                  ))}
                </ul>
              </div>
              <span className="arc__count mono" aria-hidden="true">
                {String(timeline.length - i).padStart(2, '0')}
              </span>
            </Reveal>
          ))}
        </ol>
      </div>
    </section>
  )
}
