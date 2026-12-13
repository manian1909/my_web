import { useEffect, useRef, useState } from 'react'
import { toggleTheme } from '../theme'
import './symbiote.js' // Symbiote toggle by zerowing, https://zerowing.in/toggles/

const isDark = () => document.documentElement.dataset.theme === 'dark'

// The web component has no keyboard support, so a real button drives it and it only animates.
export default function ThemeToggle() {
  const ref = useRef(null)
  const [dark, setDark] = useState(isDark)
  useEffect(() => {
    const sync = () => setDark(isDark())
    const mo = new MutationObserver(sync)
    mo.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] })
    return () => mo.disconnect()
  }, [])
  useEffect(() => {
    customElements.whenDefined('tg-symbiote').then(() => { if (ref.current) ref.current.checked = dark })
  }, [dark])
  return (
    <button type="button" className="theme-toggle" role="switch" aria-checked={dark} aria-label="Dark mode" onClick={toggleTheme}>
      <tg-symbiote ref={ref} aria-hidden="true" />
    </button>
  )
}
