import { featured, more } from '../content'
import { Diagram } from './Diagrams'
import { Reveal } from './Reveal'
import { Terminal } from './Terminal'
import { RoleMatch } from './RoleMatch'
import { GithubPulse } from './GithubPulse'
import { matchesLens, useLens } from '../lens'
import { ArrowUpRight } from './Icons'
import { useReducedMotion } from '../hooks/useReducedMotion'

// Where each project stands, written as one plain line under its title.
const byline = (item) => {
  const at = item.kind === 'Project' ? item.org : `${item.kind}, ${item.org}`
  return [at, item.when].filter(Boolean).join(' · ')
}

function Feature({ item }) {
  const { lens, setLens } = useLens()
  const lit = matchesLens(lens, item.stack)
  const still = useReducedMotion()
  return (
    <>
    <article className={`feature feature-${item.id} ${lens && !lit ? 'is-dim' : ''}`} id={item.id} aria-labelledby={`${item.id}-title`}>
      <Reveal className="feature-visual" delay={120}>
        <div className="feature-ui" data-ui>
          <Diagram diagram={item.diagram} />
        </div>
      </Reveal>
      <div className="feature-text">
        <Reveal as="h3" id={`${item.id}-title`}>
          {item.title}
        </Reveal>
        <Reveal as="p" className="feature-by" delay={60}>
          {byline(item)}
        </Reveal>
        <Reveal as="p" className="feature-summary" delay={90}>
          {item.summary}
        </Reveal>
        <Reveal as="ul" className="points" delay={140}>
          {item.points.map((p) => (
            <li key={p}>{p}</li>
          ))}
        </Reveal>
        <Reveal className="feature-foot" delay={180}>
          <ul className="tags" aria-label="Technologies">
            {item.stack.map((s) => (
              <li key={s}>
                <button type="button" className={`tag ${lens && matchesLens(lens, [s]) ? 'is-lens' : ''}`} onClick={() => setLens(s)} title={`Highlight work that uses ${s}`}>
                  {s}
                </button>
              </li>
            ))}
          </ul>
          {item.href && (
            <a className="link" href={item.href} target="_blank" rel="noreferrer">
              {item.linkText || `Visit ${item.org}`} <ArrowUpRight />
            </a>
          )}
        </Reveal>
      </div>
    </article>
    {(item.media || item.gallery) && (
      <div className="feature-strip">
        {item.media && (
          <Reveal as="figure" className="feature-media" style={{ '--ar': item.media.ar }}>
            <video autoPlay={!still} muted loop playsInline controls preload="metadata" poster={item.media.poster}>
              <source src={item.media.src} />
            </video>
            <figcaption>{item.media.caption}</figcaption>
          </Reveal>
        )}
        {item.gallery?.map((g, i) => (
          <Reveal as="figure" className="feature-media" style={{ '--ar': g.ar, '--grow': g.grow }} key={g.src} delay={(i + 1) * 80}>
            <img src={g.src} alt={g.alt} loading="lazy" />
            <figcaption>{g.caption}</figcaption>
          </Reveal>
        ))}
      </div>
    )}
    </>
  )
}

function LensBar() {
  const { lens, setLens } = useLens()
  if (!lens) return null
  const shown = [...featured.map((f) => f.stack), ...more.map((m) => [m.meta])].filter((l) => matchesLens(lens, l)).length
  return (
    <div className="lens-bar" role="status">
      <span>
        Showing work that uses <b>{lens}</b>: {shown} {shown === 1 ? 'project' : 'projects'}
      </span>
      <button type="button" className="chip-btn" onClick={() => setLens(lens)}>
        Clear
      </button>
    </div>
  )
}

function MoreRow({ m, i }) {
  const { lens } = useLens()
  return (
    <Reveal as="li" className={`more-row ${lens && !matchesLens(lens, [m.meta]) ? 'is-dim' : ''}`} delay={i * 70}>
      <h4>{m.title}</h4>
      <p className="more-meta">{m.meta}</p>
      <p className="more-text">{m.text}</p>
    </Reveal>
  )
}

export function Work() {
  return (
    <>
      <section className="section wrap work" id="work" aria-labelledby="work-title">
        <Reveal as="h2" className="section-title" id="work-title">
          Selected work
        </Reveal>

        <LensBar />
        <div className="features">
          {featured.map((item) => (
            <Feature key={item.id} item={item} />
          ))}
        </div>

        <div className="more-block">
          <Reveal as="h3" className="block-title">
            Also built
          </Reveal>
          <ul className="more">
            {more.map((m, i) => (
              <MoreRow key={m.title} m={m} i={i} />
            ))}
          </ul>
        </div>
      </section>

      <section className="section lab" id="lab" aria-labelledby="lab-title">
        <div className="wrap">
          <div className="lab-row">
            <div className="lab-text">
              <Reveal as="h2" className="section-title" id="lab-title">
                Try it yourself
              </Reveal>
              <Reveal as="h3" className="block-title">
                Does my work fit your role?
              </Reveal>
              <Reveal as="p" delay={60}>
                Paste a job description and my projects are ranked by how well they line up with it, with a plain list of what
                isn&rsquo;t covered. It runs in your browser; nothing is uploaded.
              </Reveal>
            </div>
            <Reveal className="lab-ui" delay={120}>
              <RoleMatch />
            </Reveal>
          </div>

          <div className="lab-row is-flipped" id="shell">
            <div className="lab-text">
              <Reveal as="h3" className="block-title">
                A tiny shell
              </Reveal>
              <Reveal as="p" delay={60}>
                A JavaScript re-creation of my Unix-like shell in C. Same idea: redirection, aliases, and foreground and background
                jobs. Type <code>help</code> to start.
              </Reveal>
            </div>
            <Reveal className="lab-ui" delay={120}>
              <Terminal />
            </Reveal>
          </div>

          <div className="lab-row gh-row">
            <div className="lab-text">
              <Reveal as="h3" className="block-title">
                Live from GitHub
              </Reveal>
              <Reveal as="p" delay={60}>
                My most recently updated public repositories, fetched from GitHub as the page loads.
              </Reveal>
            </div>
            <Reveal className="gh-list" delay={120}>
              <GithubPulse />
            </Reveal>
          </div>
        </div>
      </section>
    </>
  )
}
