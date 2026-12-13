import { lazy, Suspense, useEffect, useRef, useState } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { useGSAP } from '@gsap/react'
import { about, achievements, contact, education, experience, focus, profile, projects, skills } from '../data'
import { ContactActions, GitHubLink, Technologies, openProject } from '../content/parts'

gsap.registerPlugin(ScrollTrigger, useGSAP)

const ProjectStage = lazy(() => import('./ProjectStage'))
const reduced = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches

function About() {
  return (
    <section className="chapter about-ch" id="ch-about" aria-labelledby="h-about">
      <div className="about-ch__main">
        <h2 id="h-about" className="display" data-rise>
          {about.headline}
        </h2>
        {about.paragraphs.map((p) => (
          <p key={p} data-rise>
            {p}
          </p>
        ))}
      </div>
      <aside>
        <h3 className="chalk chalk--head" data-rise>
          Current focus
        </h3>
        <ul className="focus">
          {focus.map((f) => (
            <li key={f} className="chalk" data-write>
              {f}
            </li>
          ))}
        </ul>
        <dl className="facts" data-rise>
          <dt>Studying</dt>
          <dd>
            {education[0].degree}
            <br />
            {education[0].school}, {education[0].years}
          </dd>
          <dt>Interning</dt>
          <dd>
            {experience[0].role}, {experience[0].company}
          </dd>
        </dl>
      </aside>
    </section>
  )
}

function Projects() {
  const ref = useRef()
  const [active, setActive] = useState(0)
  const [near, setNear] = useState(false) // only run the 3D panel while it can be seen
  const [mounted, setMounted] = useState(false)

  useEffect(() => {
    const io = new IntersectionObserver(
      ([e]) => {
        setNear(e.isIntersecting)
        if (e.isIntersecting) setMounted(true)
      },
      { rootMargin: '40% 0px' },
    )
    io.observe(ref.current)
    return () => io.disconnect()
  }, [])

  useGSAP(
    () => {
      gsap.utils.toArray('.project', ref.current).forEach((el, i) => {
        ScrollTrigger.create({ trigger: el, start: 'top 68%', end: 'bottom 68%', onToggle: (self) => self.isActive && setActive(i) })
      })
    },
    { scope: ref },
  )

  return (
    <section ref={ref} className="chapter projects-ch" id="ch-projects" aria-labelledby="h-projects">
      <h2 id="h-projects" className="display" data-rise>
        Projects
      </h2>
      <div className="projects-ch__grid">
        <div className="projects-ch__stage" aria-hidden="true">
          {mounted && (
            <Suspense fallback={null}>
              <ProjectStage models={projects.map((p) => p.model)} active={active} running={near} />
            </Suspense>
          )}
          <p className="chalk projects-ch__caption">{projects[active].name}</p>
        </div>
        <ol className="projects-ch__list">
          {projects.map((p, i) => (
            <li key={p.name} className={`project ${i === active ? 'project--on' : ''}`}>
              <div data-rise>
                <p className="chalk">{p.category}</p>
                <h3>{p.name}</h3>
                <p className="project__summary">{p.summary}</p>
                <Technologies list={p.technologies} />
                <div className="actions">
                  <button className="btn btn--solid" onClick={() => openProject(p)}>
                    View Project
                  </button>
                  <GitHubLink url={p.github} />
                </div>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  )
}

// Achievements hang like the ID badge in the opening scene.
function Achievements() {
  return (
    <section className="chapter awards-ch" id="ch-achievements" aria-labelledby="h-awards">
      <h2 id="h-awards" className="display" data-rise>
        Achievements
      </h2>
      <ul className="hangers">
        {achievements.map((a) => (
          <li key={a.title} className={`hanger hanger--${a.tier}`}>
            <div className="hanger__swing">
              <span className="hanger__strap" />
              <span className="hanger__clip" />
              <article className="hanger__tag">
                <span className="hanger__kind">{a.kind}</span>
                <span className="hanger__mark" aria-hidden="true">
                  {a.mark}
                </span>
                <h3>{a.title}</h3>
                <p>{a.result}</p>
              </article>
            </div>
          </li>
        ))}
      </ul>
    </section>
  )
}

function Skills() {
  const [tab, setTab] = useState(0)
  const panel = useRef()
  const first = useRef(true)
  useGSAP(
    () => {
      if (first.current || reduced()) {
        first.current = false
        return
      }
      gsap.from('li', { rotateX: -80, y: 30, autoAlpha: 0, transformPerspective: 700, transformOrigin: '50% 0', duration: 0.6, stagger: 0.06, ease: 'back.out(1.6)' })
    },
    { dependencies: [tab], scope: panel },
  )
  const onKey = (e) => {
    const step = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key]
    if (!step) return
    e.preventDefault()
    const next = (tab + step + skills.length) % skills.length
    setTab(next)
    document.getElementById(`tab-${next}`).focus()
  }
  return (
    <section className="chapter skills-ch" id="ch-skills" aria-labelledby="h-skills">
      <h2 id="h-skills" className="display" data-rise>
        Skills
      </h2>
      <div className="skills-ch__grid" data-rise>
        <div className="skills-ch__tabs" role="tablist" aria-label="Skill categories" onKeyDown={onKey}>
          {skills.map((s, i) => (
            <button key={s.group} id={`tab-${i}`} role="tab" aria-selected={i === tab} aria-controls="skill-panel" tabIndex={i === tab ? 0 : -1} onClick={() => setTab(i)}>
              {s.group}
            </button>
          ))}
        </div>
        <ul ref={panel} className="skills-ch__panel" id="skill-panel" role="tabpanel" aria-labelledby={`tab-${tab}`}>
          {skills[tab].items.map((s) => (
            <li key={`${tab}-${s.name}`}>
              <span>{s.name}</span>
              {s.from && <small className="chalk">{s.from}</small>}
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}

function Contact({ onExit }) {
  return (
    <section className="chapter contact-ch" id="ch-contact" aria-labelledby="h-contact">
      <h2 id="h-contact" className="display display--huge" data-rise>
        Let’s build something intelligent.
      </h2>
      <p data-rise>Have a project, an internship or a hackathon team in mind? Write to me.</p>
      <div data-rise>
        <ContactActions />
      </div>
      <p className="contact-ch__meta" data-rise>
        <span>{contact.email}</span>
        <span>{contact.linkedinLabel}</span>
        <span>{profile.location}</span>
      </p>
      <button className="contact-ch__back" onClick={onExit}>
        ↑ Back to the room
      </button>
    </section>
  )
}

export default function Chapters({ onExit }) {
  const root = useRef()

  useGSAP(
    () => {
      // as the first chapter arrives, the desktop recedes into the dark
      const html = document.documentElement
      ScrollTrigger.create({
        trigger: root.current,
        start: 'top bottom',
        end: 'top 20%',
        onUpdate: (self) => {
          html.style.setProperty('--deep', self.progress.toFixed(3))
          html.classList.toggle('is-deep', self.progress > 0.12)
        },
      })
      if (reduced()) return
      gsap.utils.toArray('[data-rise]').forEach((el) =>
        gsap.from(el, {
          y: 70,
          rotateX: -28,
          autoAlpha: 0,
          transformPerspective: 900,
          transformOrigin: '50% 0',
          duration: 1,
          ease: 'power3.out',
          scrollTrigger: { trigger: el, start: 'top 92%', toggleActions: 'play none none reverse' },
        }),
      )
      // chalk lines are written on, left to right, as you scroll
      gsap.utils.toArray('[data-write]').forEach((el) =>
        gsap.fromTo(
          el,
          { clipPath: 'inset(-20% 100% -20% 0)' },
          { clipPath: 'inset(-20% -5% -20% 0)', ease: 'none', scrollTrigger: { trigger: el, start: 'top 92%', end: 'top 68%', scrub: true } },
        ),
      )
      // badges drop in and swing to rest
      gsap.from('.hanger__swing', {
        y: -260,
        rotation: (i) => (i % 2 ? -16 : 16),
        autoAlpha: 0,
        transformOrigin: '50% -120px',
        duration: 1.8,
        stagger: 0.12,
        ease: 'elastic.out(1, 0.55)',
        scrollTrigger: { trigger: '.hangers', start: 'top 80%', toggleActions: 'play none none reverse' },
      })
    },
    { scope: root },
  )

  return (
    <main ref={root} className="chapters">
      <About />
      <Projects />
      <Achievements />
      <Skills />
      <Contact onExit={onExit} />
    </main>
  )
}
