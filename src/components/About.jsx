import { about, awards, education, skills, status } from '../content'
import { Reveal } from './Reveal'
import { useLens } from '../lens'

export function About() {
  const { lens, setLens } = useLens()
  return (
    <section className="section wrap about" id="about" aria-labelledby="about-title">
      <Reveal as="h2" className="section-title" id="about-title">
        About me
      </Reveal>

      <div className="about-lead">
        <dl className="facts">
          {status.map((s, i) => (
            <Reveal key={s.k} delay={60 + i * 60}>
              <dt>{s.k}</dt>
              <dd>
                {s.v}
                <span>{s.sub}</span>
              </dd>
            </Reveal>
          ))}
        </dl>
        <Reveal as="p" className="statement" delay={90}>
          <b>{about.lead}</b> {about.rest}
        </Reveal>
      </div>

      <div className="edu">
        <Reveal as="figure" className="edu-photo">
          <img src="/assets/iiit-hyderabad-main-building.jpg" width="1920" height="865" loading="lazy" alt="The main building of IIIT Hyderabad, white arcaded blocks among trees in Gachibowli" />
        </Reveal>
        <div className="edu-text">
          <Reveal as="h3" className="block-title">
            {education.school}
          </Reveal>
          <Reveal as="p" className="edu-degree" delay={60}>
            {education.degree}, {education.when}. GPA {education.gpa} out of 10.
          </Reveal>
          <Reveal as="p" className="edu-courses" delay={120}>
            Courses that shaped the work above: {education.courses.join(', ')}.
          </Reveal>
        </div>
      </div>

      <div className="awards">
        <Reveal as="h3" className="block-title">
          Ranks and awards
        </Reveal>
        <ul>
          {awards.map((a, i) => (
            <Reveal as="li" key={a.label} delay={i * 60}>
              <span className={`award-figure ${a.word ? 'is-word' : ''}`}>
                {a.prefix && <span className="award-prefix">{a.prefix} </span>}
                {a.figure}
              </span>
              <strong>{a.label}</strong>
              <span className="award-detail">{a.detail}</span>
            </Reveal>
          ))}
        </ul>
      </div>

      <div className="skills">
        <Reveal as="h3" className="block-title">
          What I work with
        </Reveal>
        <Reveal as="p" className="skills-hint" delay={60}>
          Pick one to see the projects that use it.
        </Reveal>
        <div className="skills-cols">
          {skills.map((g, i) => (
            <Reveal className="skill-group" key={g.group} delay={90 + i * 70}>
              <h4>{g.group}</h4>
              <ul>
                {g.items.map((s) => (
                  <li key={s}>
                    <button
                      type="button"
                      className="skill-btn"
                      aria-pressed={lens === s}
                      onClick={() => {
                        setLens(s)
                        document.getElementById('work')?.scrollIntoView({ behavior: 'smooth' })
                      }}
                      title={`Show work that uses ${s}`}
                    >
                      {s}
                    </button>
                  </li>
                ))}
              </ul>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  )
}
