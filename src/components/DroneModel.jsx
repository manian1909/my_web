import { useEffect, useRef, useState } from 'react'
import { useReducedMotion } from '../hooks/useReducedMotion'

const MARKS = [
  { id: 'camera', label: 'ZED 2i' },
  { id: 'jetson', label: 'Jetson Xavier NX' },
  { id: 'battery', label: 'Battery' },
  { id: 'fc', label: 'Cube Orange' },
]

// A code-built quadcopter carrying the project's ZED 2i camera and Jetson; it comes apart as you scroll past.
// three.js loads only when this comes near the screen; without WebGL the parent shows the pipeline instead.
export function DroneModel({ onFail }) {
  const host = useRef(null)
  const labels = useRef({})
  const still = useReducedMotion()
  const [state, setState] = useState('idle')

  useEffect(() => {
    const el = host.current
    let dispose = null
    let cancelled = false
    const io = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return
        io.disconnect()
        setState('loading')
        import('../drone/scene')
          .then(({ mountDrone }) => {
            if (cancelled) return
            dispose = mountDrone(el, labels.current, { still })
            setState('ready')
          })
          .catch(() => {
            if (!cancelled) onFail?.()
          })
      },
      { rootMargin: '300px 0px' },
    )
    io.observe(el)
    return () => {
      cancelled = true
      io.disconnect()
      dispose?.()
    }
  }, [still, onFail])

  return (
    <div className={`drone3d is-${state}`} ref={host}>
      <canvas role="img" aria-label="A 3D quadcopter with a ZED 2i stereo camera under the nose and a Jetson under the canopy. It comes apart as you scroll; the mouse wheel over it pulls it apart and back. Drag to turn it." />
      {MARKS.map((m) => (
        <span key={m.id} className="drone3d-mark" ref={(n) => (labels.current[m.id] = n)} aria-hidden="true">
          {m.label}
        </span>
      ))}
      <p className="demo-cap">
        Scroll over it to pull it apart and back together; drag to turn it. A simple model of the chaser and where its parts sit, not my team&rsquo;s exact airframe.
      </p>
    </div>
  )
}
