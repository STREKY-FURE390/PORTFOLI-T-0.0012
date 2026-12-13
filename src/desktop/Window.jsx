import { useEffect, useRef, useState } from 'react'
import gsap from 'gsap'
import { useGSAP } from '@gsap/react'

const small = () => window.matchMedia('(max-width: 720px), (max-height: 520px)').matches

export default function Window({ app, state, z, active, onFocus, onClose, onHide }) {
  const ref = useRef()
  const [offset, setOffset] = useState({ x: 0, y: 0 })
  const [max, setMax] = useState(false)
  const { Body } = app

  // vector from the window centre to the icon that opened it
  const toOrigin = () => {
    const r = ref.current.getBoundingClientRect()
    const o = state.origin
    return o ? { x: o.x + o.width / 2 - (r.x + r.width / 2), y: o.y + o.height / 2 - (r.y + r.height / 2) } : { x: 0, y: 200 }
  }

  const home = useRef()
  const { contextSafe } = useGSAP(
    () => {
      home.current = toOrigin()
      gsap.from(ref.current.firstChild, { ...home.current, scale: 0.08, autoAlpha: 0, duration: 0.5, ease: 'expo.out' })
    },
    { scope: ref },
  )

  const leave = contextSafe((done) => {
    gsap.to(ref.current.firstChild, { ...home.current, scale: 0.08, autoAlpha: 0, duration: 0.3, ease: 'power3.in', onComplete: done })
  })

  const wasHidden = useRef(false)
  useEffect(() => {
    if (!state.hidden && wasHidden.current) gsap.to(ref.current.firstChild, { x: 0, y: 0, scale: 1, autoAlpha: 1, duration: 0.45, ease: 'expo.out' })
    wasHidden.current = state.hidden
  }, [state.hidden])

  const drag = (e) => {
    if (max || small() || e.target.closest('button')) return
    const start = { x: e.clientX - offset.x, y: e.clientY - offset.y }
    const bar = e.currentTarget
    bar.setPointerCapture(e.pointerId)
    const move = (ev) => {
      // keep the title bar reachable
      const x = Math.max(-innerWidth / 2 + 60, Math.min(innerWidth / 2 - 60, ev.clientX - start.x))
      const y = Math.max(-innerHeight * 0.1, Math.min(innerHeight * 0.65, ev.clientY - start.y))
      setOffset({ x, y })
    }
    const up = () => {
      bar.removeEventListener('pointermove', move)
      bar.removeEventListener('pointerup', up)
      bar.removeEventListener('pointercancel', up)
    }
    bar.addEventListener('pointermove', move)
    bar.addEventListener('pointerup', up)
    bar.addEventListener('pointercancel', up)
  }

  const step = (state.slot % 5) * 26
  return (
    <div
      ref={ref}
      className={`window-pos ${max ? 'window-pos--max' : ''} ${state.hidden ? 'window-pos--hidden' : ''}`}
      style={{ zIndex: z, '--w': `${app.w}px`, '--x': `${offset.x + step}px`, '--y': `${offset.y + step}px` }}
      onPointerDown={onFocus}
    >
      <section className={`window ${active ? 'window--active' : ''}`} role="dialog" aria-label={app.name}>
        <div className="window__bar" onPointerDown={drag} onDoubleClick={() => setMax((m) => !m)}>
          <span className="lights">
            <button className="light light--close" aria-label="Close" onClick={() => leave(onClose)}>
              ×
            </button>
            <button className="light light--min" aria-label="Minimise" onClick={() => leave(onHide)}>
              −
            </button>
            <button className="light light--max" aria-label="Maximise" onClick={() => setMax((m) => !m)}>
              +
            </button>
          </span>
          <span className="window__title">{app.name}</span>
        </div>
        <div className="window__body">
          <Body />
        </div>
      </section>
    </div>
  )
}
