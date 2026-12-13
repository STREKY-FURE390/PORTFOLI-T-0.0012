import { Suspense, useEffect, useRef, useState } from 'react'
import { Canvas, useFrame } from '@react-three/fiber'
import { Environment, Lightformer, useProgress } from '@react-three/drei'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { useGSAP } from '@gsap/react'
import { Room } from './three/Room'
import { Laptop } from './three/Laptop'
import { Rig } from './three/common'
import Desktop from './desktop/Desktop'
import Chapters from './chapters/Chapters'
import { ProjectDialog } from './content/parts'
import { profile } from './data'
import { P_DIVE_END, SCROLL_SCREENS, focusAt, setProgress, state } from './timeline'

gsap.registerPlugin(ScrollTrigger, useGSAP)

// Depth of field + exposure fall-off on everything behind the laptop.
function Focus({ layer }) {
  const last = useRef('')
  useFrame(({ size }) => {
    const [blur, light] = focusAt(state.frame)
    const px = (blur * Math.max(size.width, 800)) / 1280
    const next = px < 0.05 ? '' : `blur(${px.toFixed(2)}px) brightness(${light.toFixed(3)})`
    if (next !== last.current) {
      last.current = next
      layer.current.style.filter = next
      layer.current.style.transform = next ? `scale(${1 + (px * 3) / size.width})` : ''
    }
  })
  return null
}

function Loader() {
  const { active, progress } = useProgress()
  return (
    <div className={`loader ${active || progress < 100 ? '' : 'loader--done'}`} role="status">
      <span className="loader__mark">KS</span>
      <span className="loader__bar">
        <i style={{ width: `${progress}%` }} />
      </span>
    </div>
  )
}

export default function App() {
  const scroller = useRef()
  const background = useRef()
  const [open, setOpen] = useState(false) // desktop visible
  const [moved, setMoved] = useState(false)

  useGSAP(() => {
    const proxy = { p: 0 }
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    gsap.to(proxy, {
      p: 1,
      ease: 'none',
      scrollTrigger: { trigger: scroller.current, start: 'top top', end: 'bottom bottom', scrub: reduce ? true : 0.9 },
      onUpdate: () => {
        setProgress(proxy.p)
        setOpen(proxy.p >= P_DIVE_END - 0.002)
        setMoved(proxy.p > 0.01)
      },
    })
  })

  // progress 0..1 covers the 3D story only; the chapters continue below it
  const storyLength = () => scroller.current.offsetHeight - window.innerHeight
  const goTo = (p) => window.scrollTo({ top: p * storyLength(), behavior: 'smooth' })

  // development helper: jump to a scroll position
  useEffect(() => {
    if (import.meta.env.DEV) window.__seek = (p) => window.scrollTo(0, p * storyLength())
  }, [])

  return (
    <>
      <h1 className="sr-only">
        {profile.name}: {profile.identity.join(', ')}. {profile.location}.
      </h1>
      <div ref={scroller} style={{ height: `${SCROLL_SCREENS * 100}vh` }} />

      <div className="stage" aria-hidden="true">
        <div className="layer" ref={background}>
          <Canvas shadows="percentage" dpr={[1, 1.75]} frameloop={open ? 'never' : 'always'} camera={{ fov: 30, near: 0.1, far: 80 }}>
            <color attach="background" args={['#0e2d2a']} />
            <Rig />
            <Suspense fallback={null}>
              <Room />
              <Environment resolution={64}>
                <Lightformer position={[0, 4, 6]} scale={[10, 4, 1]} intensity={0.7} />
                <Lightformer position={[-6, 1, 3]} scale={[3, 6, 1]} intensity={0.5} color="#dff5ee" />
              </Environment>
            </Suspense>
            <Focus layer={background} />
          </Canvas>
        </div>
        <div className="layer">
          <Canvas dpr={[1, 2]} frameloop={open ? 'never' : 'always'} camera={{ fov: 30, near: 0.1, far: 80 }} gl={{ alpha: true }}>
            <Rig />
            <Suspense fallback={null}>
              <ambientLight intensity={0.5} color="#d6ece6" />
              <directionalLight position={[-5, 6, 9]} intensity={1.5} color="#fff4e4" />
              <directionalLight position={[7, 1, 3]} intensity={0.5} color="#bfe8dc" />
              <Laptop />
              <Environment resolution={256}>
                <color attach="background" args={['#33504b']} />
                <Lightformer position={[0, 5, 5]} scale={[10, 5, 1]} intensity={2.4} />
                <Lightformer position={[-7, 1, 2]} scale={[4, 7, 1]} intensity={1.4} />
                <Lightformer position={[7, 0, 1]} scale={[2, 8, 1]} intensity={1} color="#cdeee4" />
                <Lightformer position={[0, 1, -8]} scale={[12, 6, 1]} intensity={0.9} />
              </Environment>
            </Suspense>
          </Canvas>
        </div>
        <div className="vignette" />
      </div>

      <div className={`hint ${moved ? 'hint--gone' : ''}`}>
        <span className="hint__mouse" />
        Scroll to open the laptop
      </div>
      {!open && (
        <button className="skip" onClick={() => goTo(1)}>
          Skip to desktop
        </button>
      )}

      <Desktop open={open} onExit={() => goTo(0)} />
      <Chapters onExit={() => goTo(0)} />
      <ProjectDialog />
      <Loader />
    </>
  )
}
