import { about, profile } from '../data/content'
import { Reveal } from '../components/Reveal'
import './about.css'

export function About() {
  return (
    <section id="about" className="section about" data-shape="network">
      <div className="shell">
        <Reveal as="p" className="about__lead">
          {about.lead}
        </Reveal>

        <div className="about__cols">
          <Reveal as="div" className="about__body" stagger>
            {about.body.map((para, i) => (
              <p key={i}>{para}</p>
            ))}
          </Reveal>

          <Reveal as="dl" className="about__facts" stagger>
            <div>
              <dt className="mono">Now</dt>
              <dd>
                {profile.role}
                <br />
                {profile.company}
              </dd>
            </div>
            <div>
              <dt className="mono">Focus</dt>
              <dd>Backend & full-stack — Rails, Python, the systems underneath products</dd>
            </div>
            <div>
              <dt className="mono">Based</dt>
              <dd>{profile.location}</dd>
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  )
}
