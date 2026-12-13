import { about, achievements, contact, education, experience, focus, profile, projects, skills } from '../data'
import { ContactActions, openProject } from '../content/parts'

function About() {
  return (
    <>
      <div className="about">
        <img src="/img/face.webp" alt={profile.name} />
        <div>
          <h2>{profile.name}</h2>
          {profile.identity.map((line) => (
            <p key={line} className="about__role">
              {line}
            </p>
          ))}
        </div>
      </div>
      {about.paragraphs.map((p) => (
        <p key={p} className="about__text">
          {p}
        </p>
      ))}
      <h3 className="about__sub">Current focus</h3>
      {focus.map((f) => (
        <span key={f} className="tag">
          {f}
        </span>
      ))}
    </>
  )
}

function Experience() {
  return experience.map((e) => (
    <article key={e.company} className="entry">
      <h3>{e.role}</h3>
      <p>{e.company}</p>
      <span className="tag">{e.status}</span>
    </article>
  ))
}

function Education() {
  return education.map((e) => (
    <article key={e.school} className="entry">
      <h3>{e.degree}</h3>
      <p>{e.school}</p>
      <span className="tag">{e.years}</span>
    </article>
  ))
}

function Projects() {
  return (
    <ul className="rows rows--projects">
      {projects.map((p) => (
        <li key={p.name}>
          <div>
            <h3>{p.name}</h3>
            <p>{p.category}</p>
          </div>
          <button className="btn" onClick={() => openProject(p)}>
            View Project
          </button>
        </li>
      ))}
    </ul>
  )
}

function Achievements() {
  return (
    <ul className="rows">
      {achievements.map((a) => (
        <li key={a.title}>
          <span className={`medal medal--${a.tier}`} aria-hidden="true">
            {a.mark}
          </span>
          <div>
            <h3>{a.title}</h3>
            <p>
              {a.result} · {a.kind}
            </p>
          </div>
        </li>
      ))}
    </ul>
  )
}

function Skills() {
  return skills.map((s) => (
    <section key={s.group} className="skills">
      <h3>{s.group}</h3>
      <div>
        {s.items.map((i) => (
          <span key={i.name} className="tag">
            {i.name}
          </span>
        ))}
      </div>
    </section>
  ))
}

function Contact() {
  return (
    <>
      <ul className="rows">
        <li>
          <span>Email</span>
          <a href={`mailto:${contact.email}`}>{contact.email}</a>
        </li>
        <li>
          <span>LinkedIn</span>
          <a href={contact.linkedin} target="_blank" rel="noreferrer">
            {contact.linkedinLabel}
          </a>
        </li>
        <li>
          <span>Location</span>
          <b>{profile.location}</b>
        </li>
      </ul>
      <ContactActions />
    </>
  )
}

// Original icon glyphs, 24x24
const glyph = (d) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d={d} />
  </svg>
)

export const apps = [
  { id: 'about', name: 'About Me', Body: About, color: ['#5ea8ff', '#2463d6'], icon: glyph('M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8ZM4 21c0-4.4 3.6-7 8-7s8 2.6 8 7'), w: 560 },
  { id: 'experience', name: 'Experience', Body: Experience, color: ['#ffb45e', '#e0701c'], icon: glyph('M4 8h16v11H4zM9 8V5h6v3M4 13h16'), w: 440 },
  { id: 'education', name: 'Education', Body: Education, color: ['#b794ff', '#6d3fd1'], icon: glyph('M2 9l10-5 10 5-10 5zM6 11v5c3 3 9 3 12 0v-5M22 9v6'), w: 440 },
  { id: 'projects', name: 'Projects', Body: Projects, color: ['#69d6f2', '#1b8fc0'], icon: glyph('M3 6h7l2 2h9v11H3zM3 11h18'), w: 540 },
  { id: 'achievements', name: 'Achievements', Body: Achievements, color: ['#e8c468', '#a87a1f'], icon: glyph('M8 4h8v6a4 4 0 0 1-8 0zM8 6H4c0 3 2 4 4 4M16 6h4c0 3-2 4-4 4M12 14v4M8 20h8'), w: 520 },
  { id: 'skills', name: 'Skills', Body: Skills, color: ['#63dca0', '#16895a'], icon: glyph('M9 9h6v6H9zM6 6h12v12H6zM9 2v4M15 2v4M9 18v4M15 18v4M2 9h4M2 15h4M18 9h4M18 15h4'), w: 520 },
  { id: 'contact', name: 'Contact', Body: Contact, color: ['#ff8595', '#d63b59'], icon: glyph('M3 6h18v12H3zM3 7l9 7 9-7'), w: 460 },
]
