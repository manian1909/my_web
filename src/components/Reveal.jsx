import { useLayoutEffect, useRef, useState } from 'react'

// Content is visible by default. An element hides only at the moment it is about to scroll into view,
// then rises in, so nothing stays invisible if the visitor (or a printer, or find-in-page) never gets there.
export function Reveal({ as: Tag = 'div', delay = 0, className = '', style, children, ...rest }) {
  const ref = useRef(null)
  const [phase, setPhase] = useState('rest')

  useLayoutEffect(() => {
    const el = ref.current
    if (!el || !('IntersectionObserver' in window) || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    let raf = 0
    const play = () => {
      setPhase('pre')
      raf = requestAnimationFrame(() => (raf = requestAnimationFrame(() => setPhase('in'))))
    }
    const r = el.getBoundingClientRect()
    if (r.bottom <= 0) return // already scrolled past: leave it be
    if (r.top < window.innerHeight) {
      play() // on screen at load: the layout effect hides it before the first paint
      return () => cancelAnimationFrame(raf)
    }
    const io = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return
        io.disconnect()
        play()
      },
      { rootMargin: '0px 0px 48px 0px' },
    )
    io.observe(el)
    return () => {
      io.disconnect()
      cancelAnimationFrame(raf)
    }
  }, [])

  const cls = phase === 'pre' ? 'is-pre' : phase === 'in' ? 'is-in' : ''
  return (
    <Tag ref={ref} className={`reveal ${cls} ${className}`} style={{ '--d': `${delay}ms`, ...style }} {...rest}>
      {children}
    </Tag>
  )
}
