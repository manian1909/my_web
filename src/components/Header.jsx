import { useEffect, useState } from 'react'
import { profile } from '../content'
import { HalfMoon } from './Icons'
import { toggleTheme } from '../theme'
import { useScrollSpy } from '../hooks/useScrollSpy'

const sections = [
  { id: 'work', label: 'Work' },
  { id: 'experience', label: 'Experience' },
  { id: 'about', label: 'About' },
  { id: 'beyond', label: 'Beyond' },
  { id: 'contact', label: 'Contact' },
]

export function Header() {
  const [scrolled, setScrolled] = useState(false)
  const active = useScrollSpy(sections.map((s) => s.id), 0.5)

  useEffect(() => {
    // The bar sits on the hero's colour field until the hero has scrolled away.
    const onScroll = () => setScrolled(window.scrollY > window.innerHeight - 72)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll)
    return () => {
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onScroll)
    }
  }, [])

  return (
    <header className={`header ${scrolled ? 'is-scrolled' : ''}`}>
      <div className="header-bar">
        <a href="#top" className="brand" aria-label="Himank Singhvi, back to top">
          {profile.name}
        </a>
        <nav className="nav" aria-label="Primary">
          {sections.map((s) => (
            <a
              key={s.id}
              href={`#${s.id}`}
              className={active === s.id ? 'is-active' : ''}
              aria-current={active === s.id ? 'true' : undefined}
            >
              {s.label}
            </a>
          ))}
        </nav>
        <a className="header-cta" href={profile.resume} target="_blank" rel="noreferrer">
          Resume
        </a>
        <button type="button" className="theme-toggle" onClick={toggleTheme} aria-label="Toggle color theme">
          <HalfMoon />
        </button>
      </div>
    </header>
  )
}
