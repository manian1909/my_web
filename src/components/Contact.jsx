import { useEffect, useState } from 'react'
import { profile } from '../content'
import { Reveal } from './Reveal'
import { ArrowUp, ArrowUpRight } from './Icons'
import { ContactForm } from './ContactForm'

const clock = new Intl.DateTimeFormat('en-GB', { hour: '2-digit', minute: '2-digit', hour12: false, timeZone: 'Asia/Kolkata' })

function LocalTime() {
  const [now, setNow] = useState(() => clock.format(new Date()))
  useEffect(() => {
    const id = setInterval(() => setNow(clock.format(new Date())), 15000)
    return () => clearInterval(id)
  }, [])
  return <span>Hyderabad, India. It&rsquo;s {now} here.</span>
}

const [mailUser, mailHost] = profile.email.split('@')

const pages = [
  { href: '#work', label: 'Work' },
  { href: '#lab', label: 'Try it yourself' },
  { href: '#experience', label: 'Experience' },
  { href: '#about', label: 'About' },
  { href: '#beyond', label: 'Beyond code' },
]

export function Contact() {
  const [copied, setCopied] = useState(false)

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(profile.email)
      setCopied(true)
      setTimeout(() => setCopied(false), 1800)
    } catch {
      window.location.href = `mailto:${profile.email}`
    }
  }

  return (
    <>
      <section className="contact" id="contact" aria-labelledby="contact-title">
        <div className="wrap contact-inner">
          <div className="contact-top">
            <div className="contact-intro">
              <Reveal as="h2" className="section-title" id="contact-title">
                Let&rsquo;s work together.
              </Reveal>
              <Reveal as="p" delay={60}>
                Have an internship or a project in backend, ML or robotics? Email is the fastest way to reach me, or leave a message
                here and it goes straight to my inbox.
              </Reveal>
            </div>
            <Reveal delay={120} className="contact-form">
              <div id="message">
                <ContactForm />
              </div>
            </Reveal>
          </div>

          <Reveal className="email" delay={80}>
            <a href={`mailto:${profile.email}`} aria-label={`Email ${profile.email}`}>
              <span>{mailUser}@</span>
              <span>{mailHost}</span>
            </a>
          </Reveal>

          <div className="contact-corners">
            <LocalTime />
            <button type="button" className="copy" onClick={copy} aria-live="polite">
              {copied ? 'Copied to clipboard' : 'Copy the address'}
            </button>
          </div>
        </div>
      </section>

      <footer className="footer" aria-label="Site footer">
        <div className="wrap">
          <p className="footer-name" aria-hidden="true">
            <span>{profile.firstName}</span>
            <span>{profile.lastName}</span>
          </p>

          <div className="footer-row">
            <ul className="footer-places">
              <li>
                <a href={profile.github} target="_blank" rel="noreferrer">
                  GitHub <ArrowUpRight />
                </a>
              </li>
              <li>
                <a href={profile.linkedin} target="_blank" rel="noreferrer">
                  LinkedIn <ArrowUpRight />
                </a>
              </li>
              <li>
                <a href={profile.resume} target="_blank" rel="noreferrer">
                  Resume <ArrowUpRight />
                </a>
              </li>
            </ul>
            <ul className="footer-links">
              {pages.map((p) => (
                <li key={p.href}>
                  <a href={p.href}>{p.label}</a>
                </li>
              ))}
              <li>
                <button type="button" className="linklike" onClick={() => window.dispatchEvent(new Event('open-shortcuts'))}>
                  Keyboard shortcuts <kbd>?</kbd>
                </button>
              </li>
            </ul>
          </div>

          <p className="credits">
            Photograph: &ldquo;IIIT Hyderabad main building&rdquo; by .edu.edits,{' '}
            <a href="https://commons.wikimedia.org/w/index.php?curid=91171729">CC BY-SA 4.0</a>, via Wikimedia Commons.
          </p>

          <div className="footer-legal">
            <span>
              © {new Date().getFullYear()} {profile.name}
            </span>
            <a href="#top">
              Back to top <ArrowUp />
            </a>
          </div>
        </div>
      </footer>
    </>
  )
}
