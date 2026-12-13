import { useMemo, useRef } from 'react'
import { useFrame, useLoader, useThree } from '@react-three/fiber'
import { RoundedBox, useTexture } from '@react-three/drei'
import * as THREE from 'three'
import { TTFLoader } from 'three/examples/jsm/loaders/TTFLoader.js'
import { Font } from 'three/examples/jsm/loaders/FontLoader.js'
import { TextGeometry } from 'three/examples/jsm/geometries/TextGeometry.js'
import serifUrl from '@fontsource/libre-caslon-text/files/libre-caslon-text-latin-400-normal.woff?url'
import sansUrl from '@fontsource/inter/files/inter-latin-500-normal.woff?url'
import { profile, experience, wallNotes } from '../data'
import { CAM_Z, FOCAL, WALL_Z, at, unit, badgeAt, manAt, isPortrait, state } from '../timeline'
import { canvasTexture } from './textures'

// ---------------------------------------------------------------- wall
// canvas covers design px x:-800..2080, y:-1500..1100 so tall and wide screens stay filled
const WALL = { x: -800, y: -1500, w: 2880, h: 2600 }

function paintWall(g, w, h) {
  const k = w / WALL.w
  g.fillStyle = '#0e2d2a'
  g.fillRect(0, 0, w, h)
  const glow = (x, y, rx, ry, color, a) => {
    g.save()
    g.translate((x - WALL.x) * k, (y - WALL.y) * k)
    g.scale(1, ry / rx)
    const r = g.createRadialGradient(0, 0, 0, 0, 0, rx * k)
    r.addColorStop(0, `rgba(${color},${a})`)
    r.addColorStop(0.55, `rgba(${color},${a * 0.55})`)
    r.addColorStop(1, `rgba(${color},0)`)
    g.fillStyle = r
    g.fillRect(-rx * k, -rx * k, rx * k * 2, rx * k * 2)
    g.restore()
  }
  glow(640, 60, 620, 480, '44,88,84', 1)
  glow(240, 260, 380, 330, '33,84,77', 0.95)
  glow(640, 330, 640, 430, '30,76,70', 0.7)
  glow(-60, -40, 430, 380, '6,15,15', 1)
  glow(1330, 80, 420, 520, '6,18,14', 0.95)
  glow(1150, 640, 420, 260, '8,28,25', 0.8)
  // soft cast shadow low on the left, as in the video
  glow(300, 585, 120, 65, '4,20,19', 0.85)
  glow(380, 690, 170, 110, '4,20,19', 0.7)
  // plaster grain
  const img = g.getImageData(0, 0, w, h)
  for (let i = 0; i < img.data.length; i += 4) {
    const n = (Math.random() - 0.5) * 5
    img.data[i] += n
    img.data[i + 1] += n
    img.data[i + 2] += n
  }
  g.putImageData(img, 0, 0)
}

function Wall() {
  const map = useMemo(() => canvasTexture(1440, 1300, paintWall), [])
  const u = unit(WALL_Z)
  return (
    <group position={at(WALL.x + WALL.w / 2, WALL.y + WALL.h / 2, WALL_Z - 0.02)}>
      <mesh>
        <planeGeometry args={[WALL.w * u, WALL.h * u]} />
        <meshBasicMaterial map={map} toneMapped={false} />
      </mesh>
      <mesh position-z={0.005} receiveShadow>
        <planeGeometry args={[WALL.w * u, WALL.h * u]} />
        <shadowMaterial opacity={0.38} />
      </mesh>
    </group>
  )
}

// ---------------------------------------------------------------- raised lettering
function useFont(url) {
  const data = useLoader(TTFLoader, url)
  return useMemo(() => new Font(data), [data])
}

function Word({ text, font, left, right, baseline, depth = 0.09, spacing = 0, color }) {
  const u = unit(WALL_Z)
  const { glyphs, scale } = useMemo(() => {
    let x = 0
    const glyphs = [...text].map((ch) => {
      const advance = (font.data.glyphs[ch]?.ha ?? 500) / font.data.resolution
      const geo =
        ch === ' '
          ? null
          : new TextGeometry(ch, { font, size: 1, depth: 1, curveSegments: 10, bevelEnabled: true, bevelSize: 0.004, bevelThickness: 0.02, bevelSegments: 2 })
      const item = { geo, x }
      x += advance + spacing
      return item
    })
    return { glyphs, scale: ((right - left) * u) / (x - spacing) }
  }, [text, font, left, right, spacing, u])
  return (
    <group position={at(left, baseline, WALL_Z)} scale={[scale, scale, depth]}>
      {glyphs.map(
        (g, i) =>
          g.geo && (
            <mesh key={i} geometry={g.geo} position-x={g.x} castShadow>
              <meshStandardMaterial color={color} roughness={0.75} emissive={color} emissiveIntensity={0.12} />
            </mesh>
          ),
      )}
    </group>
  )
}

function Lettering({ portrait }) {
  const serif = useFont(serifUrl)
  const sans = useFont(sansUrl)
  return (
    <>
      <Word text={profile.word} font={serif} color="#bfc6c0" left={portrait ? 372 : 282} right={portrait ? 978 : 968} baseline={portrait ? 262 : 312} />
      <Word text={profile.subtitle} font={sans} color="#b4bcb8" spacing={0.32} left={portrait ? 420 : 366} right={portrait ? 930 : 884} baseline={portrait ? 306 : 376} depth={0.05} />
    </>
  )
}

// ---------------------------------------------------------------- handwritten notes + arrows
function paintNotes(g, box, portrait, edge) {
  g.scale(2, 2)
  g.translate(-box.x, -box.y)
  g.fillStyle = g.strokeStyle = 'rgba(214,226,221,0.8)'
  g.lineWidth = 2.2
  g.lineCap = g.lineJoin = 'round'
  const note = (lines, x, y, size, angle = -0.04) => {
    g.save()
    g.translate(x, y)
    g.rotate(angle)
    g.font = `${size}px "Nothing You Could Do"`
    lines.forEach((l, i) => g.fillText(l, i * 9, i * size * 1.05))
    g.restore()
  }
  const arrow = (x0, y0, cx, cy, x1, y1) => {
    g.beginPath()
    g.moveTo(x0, y0)
    g.quadraticCurveTo(cx, cy, x1, y1)
    g.stroke()
    const a = Math.atan2(y1 - cy, x1 - cx)
    g.beginPath()
    g.moveTo(x1 - 13 * Math.cos(a - 0.5), y1 - 13 * Math.sin(a - 0.5))
    g.lineTo(x1, y1)
    g.lineTo(x1 - 13 * Math.cos(a + 0.5), y1 - 13 * Math.sin(a + 0.5))
    g.stroke()
  }
  if (portrait) {
    note(wallNotes.topLeft, 372, -330, 27)
    arrow(560, -258, 630, -240, 632, -190)
    note(wallNotes.topRight, 748, -240, 23, 0.02)
    arrow(770, -165, 700, -145, 695, -90)
    note(wallNotes.bottomLeft, 372, -90, 25)
    arrow(470, -35, 480, 20, 530, 45)
    note(wallNotes.bottomRight, 765, -40, 24, 0.02)
    arrow(830, 15, 850, 45, 810, 75)
  } else {
    // screens narrower than 16:9 crop the sides: keep the left-hand notes inside the frame
    const shift = Math.max(0, edge + 14 - 112)
    note(wallNotes.topLeft, Math.max(140, edge + 14), 92, 23, -0.05)
    // curl arrow, top left
    g.save()
    g.translate(Math.max(0, edge + 14 - 140), 0)
    g.beginPath()
    g.moveTo(358, 98)
    g.bezierCurveTo(400, 92, 410, 126, 390, 126)
    g.bezierCurveTo(372, 122, 392, 100, 427, 146)
    g.stroke()
    arrow(410, 128, 422, 138, 428, 148)
    g.restore()
    note(wallNotes.bottomLeft, 112 + shift, 392, shift ? 19 : 22, 0.02)
    arrow(330, 292, 292, 296, 262, 334)
    note(wallNotes.topRight, 788, 66, 22, 0.02)
    arrow(857, 200, 885, 155, 934, 146)
    note(wallNotes.bottomRight, 905, 394, 24, -0.04)
    arrow(882, 332, 890, 362, 912, 374)
  }
}

function Notes({ portrait }) {
  // left edge of the visible part of the 1280-wide design frame
  const edge = useThree(({ size }) => (portrait ? 0 : Math.round(Math.max(0, 1280 - 720 * (size.width / size.height)) / 2)))
  const box = portrait ? { x: 340, y: -520, w: 680, h: 600 } : { x: 0, y: 0, w: 1280, h: 720 }
  const map = useMemo(() => canvasTexture(box.w * 2, box.h * 2, (g) => paintNotes(g, box, portrait, edge)), [portrait, edge])
  const u = unit(WALL_Z)
  return (
    <mesh position={at(box.x + box.w / 2, box.y + box.h / 2, WALL_Z + 0.02)}>
      <planeGeometry args={[box.w * u, box.h * u]} />
      <meshBasicMaterial map={map} transparent toneMapped={false} depthWrite={false} />
    </mesh>
  )
}

// ---------------------------------------------------------------- hanging ID badge
function Badge({ portrait }) {
  const ref = useRef()
  const face = useTexture('/img/face.webp')
  const camera = useThree((s) => s.camera)
  const card = useMemo(
    () =>
      canvasTexture(280, 440, (g, w, h) => {
        g.fillStyle = '#eef1f1'
        g.fillRect(0, 0, w, h)
        g.fillStyle = '#2d6f7a'
        g.fillRect(0, 0, w, 68)
        g.fillStyle = '#fff'
        g.textAlign = 'center'
        g.font = '500 30px Inter'
        g.fillText(experience[0].company, w / 2, 45)
        const img = face.image
        g.drawImage(img, 0, 0, img.width, img.height, 65, 80, 150, 197)
        g.fillStyle = '#17262b'
        g.font = '500 34px Inter'
        g.fillText(profile.name.toUpperCase(), w / 2, 305)
        g.font = '400 21px Inter'
        g.fillStyle = '#44575d'
        g.fillText(experience[0].role, w / 2, 340)
        g.fillStyle = '#245f7c'
        g.fillRect(0, 372, w, 68)
        g.fillStyle = '#fff'
        g.font = '400 19px Inter'
        g.fillText(profile.location, w / 2, 413)
      }),
    [face],
  )
  useFrame(({ clock }) => {
    const [x, y, s] = badgeAt(state.frame)
    const px = portrait ? x - 1033 + 930 : x
    const py = portrait ? y - 500 : y
    const k = camera.position.z / FOCAL
    ref.current.position.set(camera.position.x + (px - 640) * k, camera.position.y - (py - 360) * k, 0)
    ref.current.scale.setScalar(s * k)
    ref.current.rotation.y = Math.sin(clock.elapsedTime * 0.7) * 0.06
  })
  // local units = design px, origin at card centre
  return (
    <group ref={ref}>
      <mesh position={[0, 800, -2]}>
        <boxGeometry args={[14, 1400, 2]} />
        <meshStandardMaterial color="#14275c" roughness={0.6} />
      </mesh>
      {[92, 100].map((y) => (
        <mesh key={y} position={[0, y, 0]}>
          <boxGeometry args={[16, 4, 4]} />
          <meshStandardMaterial color="#dfe4e6" metalness={0.9} roughness={0.3} />
        </mesh>
      ))}
      <mesh position={[0, 78, 0]}>
        <torusGeometry args={[9, 2, 8, 24]} />
        <meshStandardMaterial color="#cfd5d8" metalness={0.9} roughness={0.25} />
      </mesh>
      <RoundedBox args={[10, 26, 6]} radius={2} position={[0, 61, 0]}>
        <meshStandardMaterial color="#d6dadd" metalness={0.9} roughness={0.3} />
      </RoundedBox>
      <RoundedBox args={[72, 116, 4]} radius={1.8} position={[0, -6, -3]}>
        <meshStandardMaterial color="#b9c8c9" roughness={0.15} metalness={0.2} transparent opacity={0.75} />
      </RoundedBox>
      <mesh position={[0, -11, 0]}>
        <planeGeometry args={[63, 99]} />
        <meshBasicMaterial map={card} toneMapped={false} color="#d5dcdc" />
      </mesh>
    </group>
  )
}

// ---------------------------------------------------------------- the person
const prepare = (t) => {
  t.colorSpace = THREE.SRGBColorSpace
  t.anisotropy = 8
}

function Person() {
  const ref = useRef()
  const map = useTexture('/img/man.webp', prepare)
  const camera = useThree((s) => s.camera)
  const shadow = useMemo(
    () =>
      canvasTexture(340, 320, (g, w, h) => {
        g.filter = 'blur(14px)'
        g.drawImage(map.image, 12, 12, w - 24, h - 24)
        g.globalCompositeOperation = 'source-in'
        g.filter = 'none'
        g.fillStyle = '#021211'
        g.fillRect(0, 0, w, h)
      }),
    [map],
  )
  // the cut-out covers design px x 360..1040, y 80..720
  useFrame(() => {
    const [s, tx, ty] = manAt(state.frame)
    const k = camera.position.z / FOCAL
    ref.current.position.set(camera.position.x + (s * 700 + tx - 640) * k, camera.position.y - (s * 400 + ty - 360) * k, 0)
    ref.current.scale.setScalar(s * k)
  })
  return (
    <group ref={ref}>
      <mesh position={[46, -6, -60]}>
        <planeGeometry args={[680, 640]} />
        <meshBasicMaterial map={shadow} transparent opacity={0.34} depthWrite={false} />
      </mesh>
      <mesh renderOrder={2}>
        <planeGeometry args={[680, 640]} />
        <meshBasicMaterial map={map} transparent alphaTest={0.02} toneMapped={false} />
      </mesh>
    </group>
  )
}

// ---------------------------------------------------------------- furniture
const gold = <meshStandardMaterial color="#c89b45" metalness={1} roughness={0.24} />

function SideTable() {
  const z = -1.6
  return (
    <group position={at(45, 585, z)} scale={unit(z)}>
      {/* marble top, gold legs and ring */}
      <mesh castShadow>
        <cylinderGeometry args={[76, 76, 17, 48]} />
        <meshStandardMaterial color="#cfd0c8" roughness={0.3} />
      </mesh>
      {[0, 1, 2, 3, 4, 5].map((i) => (
        <mesh key={i} position={[Math.cos((i * Math.PI) / 3) * 58, -125, Math.sin((i * Math.PI) / 3) * 58]}>
          <cylinderGeometry args={[2.6, 2.6, 240, 8]} />
          {gold}
        </mesh>
      ))}
      <mesh position-y={-95} rotation-x={Math.PI / 2}>
        <torusGeometry args={[58, 2.6, 8, 48]} />
        {gold}
      </mesh>
      {/* sculpture: two linked rings on a black block */}
      <mesh position-y={25} castShadow>
        <boxGeometry args={[50, 34, 40]} />
        <meshStandardMaterial color="#0c100f" roughness={0.35} />
      </mesh>
      <mesh position={[-5, 66, 4]} rotation={[0.2, 0.35, -0.5]} scale={[1, 0.82, 1]} castShadow>
        <torusGeometry args={[27, 8, 20, 48]} />
        {gold}
      </mesh>
      <mesh position={[6, 92, 0]} rotation={[0.1, -0.5, 0.6]} scale={[0.85, 1, 1]} castShadow>
        <torusGeometry args={[23, 7.5, 20, 48]} />
        {gold}
      </mesh>
      {/* lamp */}
      <mesh position={[-4, 108, -34]}>
        <cylinderGeometry args={[3, 3, 190, 12]} />
        {gold}
      </mesh>
      <group position={[2, 144, -30]}>
        <mesh scale={[64, 56, 64]} castShadow>
          <sphereGeometry args={[1, 40, 20, 0, Math.PI * 2, 0, Math.PI / 2]} />
          <meshStandardMaterial color="#0c2421" roughness={0.18} metalness={0.45} side={THREE.DoubleSide} />
        </mesh>
        <mesh rotation-x={Math.PI / 2}>
          <torusGeometry args={[64, 2.4, 8, 48]} />
          <meshStandardMaterial color="#173330" roughness={0.2} metalness={0.6} />
        </mesh>
        <pointLight position={[0, -6, 0]} color="#ffcf86" intensity={0.35} distance={1.8} decay={0} />
      </group>
    </group>
  )
}

const STOOL = [[0, -170], [93, -170], [93, -30], [92, -8], [86, 0], [0, 0]].map(([x, y]) => new THREE.Vector2(x, y))

function Stool() {
  const z = -1.6
  return (
    <mesh position={at(1086, 626, z)} scale={unit(z)} castShadow>
      <latheGeometry args={[STOOL, 48]} />
      <meshStandardMaterial color="#0a3b35" roughness={0.95} />
    </mesh>
  )
}

const rand = (i, n) => (((Math.sin(i * 12.9898 + n * 78.233) * 43758.5453) % 1) + 1) % 1
const LEAVES = Array.from({ length: 42 }, (_, i) => ({
  position: [(rand(i, 1) - 0.5) * 50, -rand(i, 2) * 120, (rand(i, 3) - 0.5) * 40],
  rotation: [(rand(i, 4) - 0.5) * 1.2, rand(i, 5) > 0.3 ? Math.PI - (rand(i, 6) - 0.5) : (rand(i, 6) - 0.5) * 2, (rand(i, 7) - 0.3) * 1.3],
  scale: 0.55 + rand(i, 8) * 0.6,
  color: ['#1d4a2c', '#2b5a30', '#163a25', '#3d6530'][i % 4],
}))

function leafGeometry() {
  const s = new THREE.Shape()
  s.moveTo(0, 0)
  s.quadraticCurveTo(45, 13, 135, 0)
  s.quadraticCurveTo(45, -13, 0, 0)
  const g = new THREE.ShapeGeometry(s, 16)
  const p = g.attributes.position
  for (let i = 0; i < p.count; i++) p.setY(i, p.getY(i) - (p.getX(i) / 135) ** 2 * 26) // droop
  g.computeVertexNormals()
  return g
}

function Plant() {
  const z = -1.9
  const leaf = useMemo(leafGeometry, [])
  return (
    <group position={at(1288, 460, z)} scale={unit(z)}>
      {LEAVES.map((l, i) => (
        <mesh key={i} geometry={leaf} position={l.position} rotation={l.rotation} scale={l.scale} castShadow>
          <meshStandardMaterial color={l.color} side={THREE.DoubleSide} roughness={0.7} />
        </mesh>
      ))}
    </group>
  )
}

function Slats() {
  const z = -2.85
  const u = unit(z)
  return (
    <group>
      {Array.from({ length: 22 }, (_, i) => (
        <mesh key={i} position={at(1166 + i * 27, -200, z)} castShadow receiveShadow>
          <boxGeometry args={[13 * u, 2600 * u, 10 * u]} />
          <meshStandardMaterial color="#0b241f" roughness={0.8} />
        </mesh>
      ))}
    </group>
  )
}

export function Room() {
  const size = useThree((s) => s.size)
  const portrait = isPortrait(size.width, size.height)
  return (
    <>
      <ambientLight intensity={1.15} color="#cfe6df" />
      <directionalLight
        position={[-6, 7, CAM_Z * 0.6]}
        intensity={1.8}
        color="#fff3e2"
        castShadow
        shadow-mapSize={[2048, 2048]}
        shadow-camera-left={-12}
        shadow-camera-right={12}
        shadow-camera-top={12}
        shadow-camera-bottom={-12}
        shadow-radius={6}
        shadow-bias={-0.0004}
      />
      <Wall />
      <Slats />
      <Lettering portrait={portrait} />
      <Notes portrait={portrait} />
      <SideTable />
      <Stool />
      <Plant />
      <Person />
      <Badge portrait={portrait} />
    </>
  )
}
