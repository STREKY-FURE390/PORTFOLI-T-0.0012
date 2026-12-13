import { useEffect, useRef, useState } from 'react'
import gsap from 'gsap'
import { useGSAP } from '@gsap/react'
import { apps } from './apps'
import Window from './Window'
import { gradientStops, profile } from '../data'

// Same gradient as the 3D screen shader: t = 0.35x + 0.65y
function Wallpaper() {
  const n = 0.35 ** 2 + 0.65 ** 2
  return (
    <svg className="wallpaper" viewBox="0 0 1 1" preserveAspectRatio="none" aria-hidden="true">
      <linearGradient id="wall" x1="0" y1="0" x2={0.35 / n} y2={0.65 / n}>
        {gradientStops.map(([t, c]) => (
          <stop key={t} offset={t} stopColor={`rgb(${c})`} />
        ))}
      </linearGradient>
      <rect width="1" height="1" fill="url(#wall)" />
    </svg>
  )
}

function Clock() {
  const [now, setNow] = useState(() => new Date())
  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), 15000)
    return () => clearInterval(id)
  }, [])
  return (
    <time>
      {now.toLocaleDateString(undefined, { weekday: 'short', day: 'numeric', month: 'short' })}{' '}
      {now.toLocaleTimeString(undefined, { hour: '2-digit', minute: '2-digit' })}
    </time>
  )
}

// Menu bar entries scroll to the chapters below the desktop.
const CHAPTERS = ['About', 'Projects', 'Achievements', 'Skills', 'Contact']
const goChapter = (name) => document.getElementById(`ch-${name.toLowerCase()}`)?.scrollIntoView({ behavior: 'smooth' })

export default function Desktop({ open, onExit }) {
  const root = useRef()
  const [windows, setWindows] = useState([]) // order = stacking order
  const [selected, setSelected] = useState(null)

  const launch = (id, from) => {
    setSelected(id)
    setWindows((list) => {
      const found = list.find((w) => w.id === id)
      const origin = from?.getBoundingClientRect()
      const entry = found ? { ...found, hidden: false } : { id, origin, slot: list.length }
      return [...list.filter((w) => w.id !== id), entry]
    })
  }
  const update = (id, patch) => setWindows((list) => list.map((w) => (w.id === id ? { ...w, ...patch } : w)))
  const focus = (id) => setWindows((list) => (list.at(-1)?.id === id ? list : [...list.filter((w) => w.id !== id), list.find((w) => w.id === id)]))
  const close = (id) => setWindows((list) => list.filter((w) => w.id !== id))
  const top = windows.filter((w) => !w.hidden).at(-1)

  useEffect(() => {
    const onKey = (e) => e.key === 'Escape' && !document.querySelector('dialog[open]') && top && close(top.id)
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [top])

  // Menu bar drops in, icons pop one by one, dock rises — then the reverse on the way out.
  const intro = useRef()
  useGSAP(
    () => {
      intro.current = gsap
        .timeline({ paused: true })
        .from('.menubar', { yPercent: -100, duration: 0.45, ease: 'power3.out' })
        .from('.icon', { scale: 0.2, y: -30, autoAlpha: 0, duration: 0.55, stagger: 0.07, ease: 'back.out(1.9)' }, 0.1)
        .from('.dock', { yPercent: 160, duration: 0.6, ease: 'back.out(1.4)' }, 0.15)
    },
    { scope: root },
  )
  useEffect(() => {
    if (open) intro.current.restart()
  }, [open])

  return (
    <div ref={root} style={{ display: 'contents' }}>
    <div className={`desktop ${open ? 'desktop--open' : ''}`} inert={!open} onPointerDown={(e) => e.target === e.currentTarget && setSelected(null)}>
      <Wallpaper />
      <div className="dim" />

      <div className="icons">
        {apps.map((a) => (
          <button key={a.id} className={`icon ${selected === a.id ? 'icon--on' : ''}`} onClick={(e) => launch(a.id, e.currentTarget)}>
            <span className="tile" style={{ background: `linear-gradient(160deg, ${a.color[0]}, ${a.color[1]})` }}>
              {a.icon}
            </span>
            <span className="icon__name">{a.name}</span>
          </button>
        ))}
      </div>

      {windows.map((w, z) => (
        <Window
          key={w.id}
          app={apps.find((a) => a.id === w.id)}
          state={w}
          z={10 + z}
          active={top?.id === w.id}
          onFocus={() => focus(w.id)}
          onClose={() => close(w.id)}
          onHide={() => update(w.id, { hidden: true })}
        />
      ))}

      <footer className="dock">
        {apps.map((a) => (
          <button key={a.id} aria-label={a.name} data-name={a.name} onClick={(e) => launch(a.id, e.currentTarget)}>
            <span className="tile" style={{ background: `linear-gradient(160deg, ${a.color[0]}, ${a.color[1]})` }}>
              {a.icon}
            </span>
            <i className={windows.some((w) => w.id === a.id) ? 'dot dot--on' : 'dot'} />
          </button>
        ))}
      </footer>

      <button className="more" onClick={() => goChapter('About')}>
        Scroll to see my work ↓
      </button>
    </div>
      <header className={`menubar ${open ? 'menubar--open' : ''}`} inert={!open}>
        <button className="menubar__logo" onClick={(e) => launch('about', e.currentTarget)}>
          KS
        </button>
        <strong>{profile.name}</strong>
        <nav>
          {CHAPTERS.map((c) => (
            <button key={c} onClick={() => goChapter(c)}>
              {c}
            </button>
          ))}
        </nav>
        <span className="menubar__space" />
        <button className="menubar__exit" onClick={onExit} aria-label="Back to room">
          <span>Back to room</span>
        </button>
        <Clock />
      </header>
    </div>
  )
}
