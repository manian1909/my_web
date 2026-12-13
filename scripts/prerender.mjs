// After `vite build`, writes the site's text into dist/index.html as plain HTML,
// so crawlers and AI tools that don't run JavaScript (Gemini, link previews) can read it.
// React replaces it on load; it stays hidden for people.
import { readFileSync, writeFileSync } from 'node:fs'
import * as c from '../src/content.js'

const esc = (s = '') => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')
const li = (xs) => `<ul>${xs.map((x) => `<li>${esc(x)}</li>`).join('')}</ul>`
const { profile: p } = c

const html = `<main class="prerender">
<h1>${esc(p.name)}</h1>
<p>${esc(p.intro)}</p>
<p>${esc(c.about.lead)} ${esc(c.about.rest)}</p>
${li(c.status.map((s) => `${s.k}: ${s.v} (${s.sub})`))}
<h2>Work</h2>
${c.featured.map((f) => `<section>
<h3>${esc(f.title)}</h3>
<p>${esc([f.kind, f.org, f.when].filter(Boolean).join(' · '))}</p>
<p>${esc(f.summary)}</p>
${li(f.points)}
<p>Stack: ${esc(f.stack.join(', '))}</p>
${f.href ? `<p><a href="${esc(f.href)}">${esc(f.linkText || f.href)}</a></p>` : ''}
</section>`).join('\n')}
<h2>Also built</h2>
${li(c.more.map((m) => `${m.title} (${m.meta}): ${m.text}`))}
<h2>Experience</h2>
${li(c.experience.map((e) => `${e.when}, ${e.org}, ${e.role}: ${e.note}`))}
<h2>Education</h2>
<p>${esc(`${c.education.degree}, ${c.education.school}, ${c.education.when}. CGPA ${c.education.gpa}.`)}</p>
<p>Courses: ${esc(c.education.courses.join(', '))}</p>
<h2>Awards</h2>
${li(c.awards.map((a) => [a.prefix, a.figure, a.label, a.detail].filter(Boolean).join(' ')))}
<h2>Skills</h2>
${li(c.skills.map((s) => `${s.group}: ${s.items.join(', ')}`))}
<h2>Beyond work</h2>
${li(c.hobbies.map((h) => `${h.title}: ${h.lead} ${h.text}`))}
<h2>Contact</h2>
<p>Email <a href="mailto:${esc(p.email)}">${esc(p.email)}</a> · <a href="${esc(p.github)}">GitHub</a> · <a href="${esc(p.linkedin)}">LinkedIn</a> · <a href="${esc(p.resume)}">Resume (PDF)</a></p>
</main>`

const file = 'dist/index.html'
const page = readFileSync(file, 'utf8')
if (!page.includes('<div id="root"></div>')) throw new Error('prerender: empty #root not found in dist/index.html')
writeFileSync(file, page.replace('<div id="root"></div>', `<div id="root">${html}</div>`))
console.log(`prerender: wrote ${html.length} chars of content into ${file}`)
