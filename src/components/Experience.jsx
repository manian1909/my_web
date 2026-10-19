import { experience } from '../content'
import { Reveal } from './Reveal'

export function Experience() {
  return (
    <section className="section wrap experience" id="experience" aria-labelledby="experience-title">
      <Reveal as="h2" className="statement-title" id="experience-title">
        <span>Where I&rsquo;ve worked,</span> <span>and who with.</span>
      </Reveal>

      <div className="ledger-wrap">
        <ol className="ledger">
          {experience.map((e, i) => {
            const Row = e.target ? 'a' : 'div'
            return (
              <Reveal as="li" key={e.org} delay={90 + i * 60}>
                <Row className="ledger-row" {...(e.target ? { href: `#${e.target}` } : {})}>
                  <span className="ledger-when">{e.when}</span>
                  <span className="ledger-org">
                    {e.org}
                    {e.target && (
                      <span className="ledger-go" aria-hidden="true">
                        ↓
                      </span>
                    )}
                  </span>
                  <span className="ledger-role">{e.role}</span>
                  <span className="ledger-note">{e.note}</span>
                </Row>
              </Reveal>
            )
          })}
        </ol>
      </div>
    </section>
  )
}
