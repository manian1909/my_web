import { useRef } from 'react'
import { profile } from '../content'
import { PursuitCanvas } from './PursuitCanvas'
import { ArrowDown } from './Icons'

const Letters = ({ text }) =>
  [...text].map((ch, i) => (
    <span className="ch" key={i}>
      {ch}
    </span>
  ))

export function Hero() {
  const hud = useRef(null)

  return (
    <section className="hero" id="top" aria-label="Introduction">
      <PursuitCanvas hudRef={hud} />

      <div className="wrap hero-inner">
        <h1 className="hero-name">
          <span className="line">
            <span style={{ '--d': '40ms' }}>
              <Letters text={profile.firstName} />
            </span>
          </span>
          <span className="line">
            <span style={{ '--d': '150ms' }}>
              <Letters text={profile.lastName} />
            </span>
          </span>
        </h1>

        <div className="hero-foot">
          <p className="sim-caption fade-in" style={{ '--d': '900ms' }}>
            Move your cursor. The drone chases it, a small version of the pursuit drone I&rsquo;m building.
            <span ref={hud} className="sim-hud" aria-hidden="true" />
          </p>

          <div className="hero-side fade-in" style={{ '--d': '520ms' }}>
            <p className="hero-intro">{profile.intro}</p>
            <div className="hero-actions">
              <a className="button" href="#work">
                See my work <ArrowDown />
              </a>
              <a className="link" href={profile.resume} target="_blank" rel="noreferrer">
                Resume
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
