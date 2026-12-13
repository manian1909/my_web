import { useEffect, useRef, useState } from 'react'
import { hobbies } from '../content'
import { useReducedMotion } from '../hooks/useReducedMotion'

// Every photo in order, three per hobby; scrolling the tall section flies the camera through them.
const shots = hobbies.flatMap((h, i) => h.photos.map((p, k) => ({ ...p, h: i, j: i * 3 + k, k })))
// Where each of a hobby's three photos sits around the centre, mirrored on every other photo.
const OX = [-1.6, 1.5, -0.2]
const OY = [-0.9, 0.7, -0.2]
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v))

export function Hobbies() {
  const sec = useRef(null)
  const figs = useRef([])
  const still = useReducedMotion()
  const [now, setNow] = useState(0)

  useEffect(() => {
    if (still) return
    let raf = 0
    const frame = () => {
      raf = 0
      const r = sec.current.getBoundingClientRect()
      if (r.bottom < 0 || r.top > innerHeight) return
      const p = clamp(-r.top / (r.height - innerHeight)) * (shots.length + 1.5)
      const s = innerWidth * (innerWidth < 760 ? 0.22 : 0.16)
      let front = null
      shots.forEach((sh, i) => {
        const d = sh.j - p + 1.2
        const el = figs.current[i]
        const flip = sh.j % 2 ? -1 : 1
        el.style.opacity = d > -0.25 && d < 3 ? clamp(1 - (d - 1.2) / 1.6) * clamp((d + 0.25) / 0.35) : 0
        el.style.transform = `translate(-50%,-50%) translate3d(${OX[sh.k] * flip * s}px,${OY[sh.k] * s * 0.8}px,${-d * 1300}px)`
        if (front === null && d > -0.25 && d < 0.9) front = sh.h
      })
      if (front !== null) setNow(front)
    }
    const kick = () => (raf ||= requestAnimationFrame(frame))
    kick()
    addEventListener('scroll', kick, { passive: true })
    addEventListener('resize', kick)
    return () => {
      cancelAnimationFrame(raf)
      removeEventListener('scroll', kick)
      removeEventListener('resize', kick)
    }
  }, [still])

  const h = hobbies[now]
  const credit = h.photos.map((p) => p.credit).join(' · ')
  return (
    <section className="beyond" id="beyond" ref={sec} aria-labelledby="beyond-title">
      <div className="tunnel">
        <div className="tunnel-head">
          <h2 className="section-title" id="beyond-title">
            Off the clock
          </h2>
          <p>Five things I do when the drone is charging. Keep scrolling.</p>
        </div>
        {shots.map((s, i) => (
          <figure className="tunnel-photo" key={s.src} ref={(el) => (figs.current[i] = el)}>
            <img src={s.src} alt={`${hobbies[s.h].title}: ${s.credit}`} loading="lazy" decoding="async" />
          </figure>
        ))}
        <div className="tunnel-now" aria-live="polite">
          <h3>{h.title}</h3>
          <p>
            {h.lead} {h.text}
          </p>
        </div>
        {credit && <p className="tunnel-credit">Photo: {credit}</p>}
      </div>
    </section>
  )
}
