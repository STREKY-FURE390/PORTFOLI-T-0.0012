import { useMemo, useRef } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { Environment, Lightformer, RoundedBox } from '@react-three/drei'
import * as THREE from 'three'
import { canvasTexture } from '../three/textures'

// One small 3D illustration per project, in the same materials as the room.
const gold = <meshStandardMaterial color="#c89b45" metalness={1} roughness={0.25} />
const metal = <meshStandardMaterial color="#c4c9ca" metalness={0.75} roughness={0.34} />
const dark = <meshStandardMaterial color="#0d2b27" metalness={0.4} roughness={0.35} />
const mint = <meshStandardMaterial color="#7fb896" roughness={0.5} />

function useTick(fn) {
  const ref = useRef()
  useFrame(({ clock }) => ref.current && fn(ref.current, clock.elapsedTime))
  return ref
}

function Rocket() {
  const moon = useTick((g, t) => (g.rotation.y = t * 0.9))
  const body = useMemo(
    () => [[0, -0.85], [0.3, -0.85], [0.36, -0.4], [0.36, 0.35], [0.28, 0.75], [0.14, 1.05], [0, 1.2]].map(([x, y]) => new THREE.Vector2(x, y)),
    [],
  )
  return (
    <group rotation-z={-0.35}>
      <mesh>
        <latheGeometry args={[body, 40]} />
        {metal}
      </mesh>
      <mesh position={[0, 0.3, 0.34]}>
        <torusGeometry args={[0.13, 0.035, 12, 32]} />
        {gold}
      </mesh>
      {[0, 1, 2].map((i) => (
        <group key={i} rotation-y={(i * Math.PI * 2) / 3}>
          <mesh position={[0.42, -0.68, 0]} rotation-z={-0.5}>
            <boxGeometry args={[0.3, 0.5, 0.05]} />
            {gold}
          </mesh>
        </group>
      ))}
      <mesh position-y={-1.08} rotation-x={Math.PI}>
        <coneGeometry args={[0.2, 0.42, 24]} />
        <meshStandardMaterial color="#ffcf86" emissive="#ff9d3c" emissiveIntensity={0.8} />
      </mesh>
      <group rotation-x={0.35}>
        <mesh rotation-x={Math.PI / 2}>
          <torusGeometry args={[1.25, 0.012, 8, 90]} />
          {mint}
        </mesh>
        <group ref={moon}>
          <mesh position-x={1.25}>
            <sphereGeometry args={[0.11, 24, 24]} />
            {mint}
          </mesh>
        </group>
      </group>
    </group>
  )
}

function Glyph({ text, position }) {
  const map = useMemo(
    () =>
      canvasTexture(128, 128, (g) => {
        g.fillStyle = '#e8efec'
        g.beginPath()
        g.arc(64, 64, 62, 0, Math.PI * 2)
        g.fill()
        g.fillStyle = '#0d2b27'
        g.textAlign = 'center'
        g.textBaseline = 'middle'
        g.font = '600 70px Inter, "Nirmala UI", sans-serif'
        g.fillText(text, 64, 68)
      }),
    [text],
  )
  const ref = useTick((m, t) => (m.position.y = position[1] + Math.sin(t * 1.6 + position[0]) * 0.07))
  return (
    <sprite ref={ref} position={position} scale={0.52}>
      <spriteMaterial map={map} toneMapped={false} />
    </sprite>
  )
}

// a chip that runs locally, talking Tamil and English
function Chip() {
  return (
    <group>
      <group rotation-x={0.75} rotation-y={0.6}>
        <RoundedBox args={[1.5, 0.2, 1.5]} radius={0.05}>
          {dark}
        </RoundedBox>
        <RoundedBox args={[0.8, 0.1, 0.8]} radius={0.03} position-y={0.14}>
          {metal}
        </RoundedBox>
        {[0, 1, 2, 3].map((side) => (
          <group key={side} rotation-y={(side * Math.PI) / 2}>
            {[-0.5, -0.25, 0, 0.25, 0.5].map((x) => (
              <mesh key={x} position={[x, -0.02, 0.86]}>
                <boxGeometry args={[0.09, 0.05, 0.24]} />
                {gold}
              </mesh>
            ))}
          </group>
        ))}
      </group>
      <Glyph text="அ" position={[-0.95, 0.85, 0.3]} />
      <Glyph text="A" position={[0.95, 0.65, 0.3]} />
    </group>
  )
}

function Mic() {
  const rings = useTick((g, t) =>
    g.children.forEach((r, i) => {
      const p = (t * 0.55 + i / 3) % 1
      r.scale.setScalar(0.65 + p * 1.1)
      r.material.opacity = 0.7 * (1 - p)
    }),
  )
  return (
    <group position-y={0.15}>
      <mesh position-y={0.35}>
        <capsuleGeometry args={[0.34, 0.55, 12, 32]} />
        {metal}
      </mesh>
      {[0.2, 0.36, 0.52].map((y) => (
        <mesh key={y} position-y={y} rotation-x={Math.PI / 2}>
          <torusGeometry args={[0.345, 0.012, 8, 48]} />
          {dark}
        </mesh>
      ))}
      <mesh position-y={0.12} rotation-z={Math.PI}>
        <torusGeometry args={[0.52, 0.045, 12, 48, Math.PI]} />
        {gold}
      </mesh>
      <mesh position-y={-0.65}>
        <cylinderGeometry args={[0.045, 0.045, 0.5, 16]} />
        {gold}
      </mesh>
      <mesh position-y={-0.93}>
        <cylinderGeometry args={[0.4, 0.45, 0.09, 40]} />
        {dark}
      </mesh>
      <group ref={rings} position-y={0.3}>
        {[0, 1, 2].map((i) => (
          <mesh key={i}>
            <torusGeometry args={[0.75, 0.012, 8, 64]} />
            <meshBasicMaterial color="#9fd6b6" transparent />
          </mesh>
        ))}
      </group>
    </group>
  )
}

// three groups of points around their centres
const CLUSTERS = [
  { c: [-0.75, 0.45, 0], color: '#c89b45' },
  { c: [0.75, 0.3, -0.3], color: '#7fb896' },
  { c: [0.05, -0.65, 0.3], color: '#e8efec' },
]
const seeded = (n) => (((Math.sin(n * 127.1) * 43758.5453) % 1) + 1) % 1
function Clusters() {
  return CLUSTERS.map((cl, k) => (
    <group key={k} position={cl.c}>
      <mesh>
        <torusGeometry args={[0.55, 0.008, 8, 64]} />
        <meshBasicMaterial color={cl.color} transparent opacity={0.45} />
      </mesh>
      {Array.from({ length: 16 }, (_, i) => (
        <mesh key={i} position={[0, 1, 2].map((a) => (seeded(k * 100 + i * 3 + a + 1) - 0.5) * 0.75)}>
          <sphereGeometry args={[0.06 + seeded(i + k) * 0.04, 16, 16]} />
          <meshStandardMaterial color={cl.color} roughness={0.35} metalness={0.3} />
        </mesh>
      ))}
    </group>
  ))
}

function Filter() {
  const drops = useTick((g, t) =>
    g.children.forEach((d, i) => {
      d.position.y = 1.25 - ((t * 0.7 + seeded(i + 3)) % 1) * 2.4
    }),
  )
  return (
    <group rotation-x={0.12}>
      {[
        [0.55, '#b9a37a'],
        [0, '#2e3b39'],
        [-0.55, '#d9d5c8'],
      ].map(([y, color]) => (
        <group key={y} position-y={y}>
          <mesh>
            <cylinderGeometry args={[0.72, 0.72, 0.34, 48]} />
            <meshStandardMaterial color={color} roughness={0.95} />
          </mesh>
          <mesh position-y={-0.21} rotation-x={Math.PI / 2}>
            <torusGeometry args={[0.76, 0.03, 10, 64]} />
            {gold}
          </mesh>
        </group>
      ))}
      <mesh>
        <cylinderGeometry args={[0.79, 0.79, 1.85, 48, 1, true]} />
        <meshStandardMaterial color="#bfe6d8" transparent opacity={0.16} side={THREE.DoubleSide} depthWrite={false} />
      </mesh>
      <group ref={drops}>
        {Array.from({ length: 9 }, (_, i) => (
          <mesh key={i} position={[(seeded(i) - 0.5) * 0.9, 0, 0.8]} scale={[1, 1.5, 1]}>
            <sphereGeometry args={[0.045, 12, 12]} />
            <meshStandardMaterial color="#9fdcf0" roughness={0.1} metalness={0.3} />
          </mesh>
        ))}
      </group>
    </group>
  )
}

function Pipe() {
  const scan = useTick((g, t) => (g.position.x = Math.sin(t * 0.8) * 0.95))
  const drop = useTick((m, t) => (m.position.y = -0.4 - ((t * 0.8) % 1) * 0.75))
  return (
    <group rotation-z={0.12} rotation-y={-0.45}>
      <mesh rotation-z={Math.PI / 2}>
        <cylinderGeometry args={[0.36, 0.36, 2.7, 40, 1, true]} />
        <meshStandardMaterial color="#9fc9bf" transparent opacity={0.28} side={THREE.DoubleSide} depthWrite={false} />
      </mesh>
      <mesh rotation-z={Math.PI / 2}>
        <cylinderGeometry args={[0.2, 0.2, 2.7, 24]} />
        <meshStandardMaterial color="#3f8fa8" roughness={0.2} />
      </mesh>
      {[-1.35, 1.35].map((x) => (
        <mesh key={x} position-x={x} rotation-y={Math.PI / 2}>
          <torusGeometry args={[0.38, 0.07, 12, 48]} />
          {metal}
        </mesh>
      ))}
      <mesh position={[0.25, -0.36, 0]}>
        <sphereGeometry args={[0.075, 16, 16]} />
        <meshStandardMaterial color="#ff9d6b" emissive="#ff6a3c" emissiveIntensity={0.9} />
      </mesh>
      <mesh ref={drop} position-x={0.25}>
        <sphereGeometry args={[0.05, 12, 12]} />
        <meshStandardMaterial color="#9fdcf0" />
      </mesh>
      <group ref={scan}>
        <mesh rotation-y={Math.PI / 2}>
          <torusGeometry args={[0.62, 0.022, 10, 64]} />
          <meshBasicMaterial color="#d9fff0" />
        </mesh>
        <mesh rotation-y={Math.PI / 2}>
          <circleGeometry args={[0.6, 48]} />
          <meshBasicMaterial color="#8fe0c0" transparent opacity={0.16} side={THREE.DoubleSide} depthWrite={false} />
        </mesh>
      </group>
    </group>
  )
}

const MODELS = { rocket: Rocket, chip: Chip, mic: Mic, clusters: Clusters, filter: Filter, pipe: Pipe }

// The active model spins in; the previous one spins away.
function Slot({ name, active }) {
  const ref = useRef()
  const Model = MODELS[name]
  useFrame(({ clock, pointer }, dt) => {
    const g = ref.current
    const s = THREE.MathUtils.damp(g.scale.x, active ? 1 : 0.0001, 6, Math.min(dt, 0.05))
    g.scale.setScalar(s)
    g.visible = s > 0.01
    g.rotation.y = (1 - s) * 2.6 + Math.sin(clock.elapsedTime * 0.45) * 0.35 + pointer.x * 0.25
  })
  return (
    <group ref={ref} scale={0.0001}>
      <Model />
    </group>
  )
}

function Fit() {
  // keep the whole illustration in view whatever the panel's shape
  const camera = useThree((s) => s.camera)
  const size = useThree((s) => s.size)
  useFrame(() => {
    camera.position.z = 6.4 * Math.max(1, 1 / (size.width / size.height))
  })
  return null
}

export default function ProjectStage({ models, active, running }) {
  return (
    <Canvas dpr={[1, 1.75]} frameloop={running ? 'always' : 'never'} camera={{ fov: 30, position: [0, 0, 6.4] }} gl={{ alpha: true }}>
      <Fit />
      <ambientLight intensity={0.7} color="#d6ece6" />
      <directionalLight position={[-4, 5, 6]} intensity={1.7} color="#fff1dc" />
      {models.map((m, i) => (
        <Slot key={m} name={m} active={i === active} />
      ))}
      <Environment resolution={128}>
        <color attach="background" args={['#2b4a44']} />
        <Lightformer position={[0, 5, 5]} scale={[10, 4, 1]} intensity={2.2} />
        <Lightformer position={[-6, 0, 2]} scale={[3, 6, 1]} intensity={1.2} />
        <Lightformer position={[6, 0, -2]} scale={[3, 6, 1]} intensity={1} color="#cdeee4" />
      </Environment>
    </Canvas>
  )
}
