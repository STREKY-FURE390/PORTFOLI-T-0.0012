import { useLayoutEffect, useMemo, useRef } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import * as THREE from 'three'
import { gradientStops } from '../data'
import { FOCAL, LAPTOP_SCALE, LID_ANGLE, glareAt, isPortrait, laptopAt, state, viewRect } from '../timeline'
import { canvasTexture } from './textures'

// Model units: width 3.04, lid 2.05, base depth 2.12. Origin = centre of the hinge.
const W = 3.04
const LID_H = 2.05
const DEPTH = 2.12
const SCREEN = { w: 2.9, h: 1.82, y: 1.02 }

function slab(w, h, r, t, bevel = 0.012) {
  const s = new THREE.Shape()
  const x = -w / 2 + bevel
  const y = -h / 2 + bevel
  const ww = w - bevel * 2
  const hh = h - bevel * 2
  s.moveTo(x + r, y)
  s.lineTo(x + ww - r, y)
  s.quadraticCurveTo(x + ww, y, x + ww, y + r)
  s.lineTo(x + ww, y + hh - r)
  s.quadraticCurveTo(x + ww, y + hh, x + ww - r, y + hh)
  s.lineTo(x + r, y + hh)
  s.quadraticCurveTo(x, y + hh, x, y + hh - r)
  s.lineTo(x, y + r)
  s.quadraticCurveTo(x, y, x + r, y)
  const g = new THREE.ExtrudeGeometry(s, { depth: t - bevel * 2, bevelEnabled: true, bevelSize: bevel, bevelThickness: bevel, bevelSegments: 3, curveSegments: 12 })
  g.center()
  return g
}

// ---------------------------------------------------------------- screen
const screenMaterial = new THREE.ShaderMaterial({
  uniforms: {
    uStops: { value: gradientStops.map(([t, c]) => new THREE.Vector4(c[0] / 255, c[1] / 255, c[2] / 255, t)) },
    uFill: { value: 0 },
    uRes: { value: new THREE.Vector2(1, 1) },
    uGlare: { value: new THREE.Vector2(0, 0) },
  },
  vertexShader: `
    varying vec2 vUv;
    void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
  fragmentShader: `
    uniform vec4 uStops[${gradientStops.length}];
    uniform float uFill;
    uniform vec2 uRes, uGlare;
    varying vec2 vUv;
    void main() {
      // as the screen fills the window the gradient moves from screen space to window space,
      // so the hand-over to the HTML desktop is invisible
      vec2 local = vec2(vUv.x, 1.0 - vUv.y);
      vec2 win = vec2(gl_FragCoord.x / uRes.x, 1.0 - gl_FragCoord.y / uRes.y);
      vec2 p = mix(local, win, uFill);
      float t = 0.35 * p.x + 0.65 * p.y;
      vec3 c = uStops[0].rgb;
      for (int i = 1; i < ${gradientStops.length}; i++)
        c = mix(c, uStops[i].rgb, clamp((t - uStops[i - 1].w) / (uStops[i].w - uStops[i - 1].w), 0.0, 1.0));
      float d = local.x - (1.0 - local.y) * 0.22 - uGlare.x;
      float band = smoothstep(-0.55, -0.02, d) * (1.0 - smoothstep(-0.03, 0.03, d));
      c += vec3(0.75, 0.85, 0.82) * band * uGlare.y * (1.0 - uFill);
      gl_FragColor = vec4(c, 1.0);
    }`,
})

// ---------------------------------------------------------------- keyboard
const ROWS = [
  { h: 0.55, keys: [['esc', 1.45], ...['F1', 'F2', 'F3', 'F4', 'F5', 'F6', 'F7', 'F8', 'F9', 'F10', 'F11', 'F12', '⏻'].map((k) => [k, 1])] },
  { h: 1, keys: [...'`1234567890-='].map((k) => [k, 1]).concat([['delete', 1.45]]) },
  { h: 1, keys: [['tab', 1.45]].concat([...'QWERTYUIOP[]\\'].map((k) => [k, 1])) },
  { h: 1, keys: [['caps', 1.75]].concat([..."ASDFGHJKL;'"].map((k) => [k, 1]), [['return', 1.75]]) },
  { h: 1, keys: [['shift', 2.25]].concat([...'ZXCVBNM,./'].map((k) => [k, 1]), [['shift', 2.25]]) },
  { h: 1, keys: [['fn', 1], ['ctrl', 1], ['opt', 1], ['cmd', 1.25], ['', 5], ['cmd', 1.25], ['opt', 1], ['◀', 1], ['▼', 1], ['▶', 1]] },
]
const AREA = { w: 2.72, d: 0.98, z: 0.11 }

function layout() {
  const total = ROWS.reduce((a, r) => a + r.h, 0)
  let z = 0
  return ROWS.flatMap((row) => {
    const units = row.keys.reduce((a, k) => a + k[1], 0)
    const d = (row.h / total) * AREA.d
    let x = -AREA.w / 2
    const out = row.keys.map(([label, size]) => {
      const w = (size / units) * AREA.w
      const key = { label, x: x + w / 2, z: AREA.z + z + d / 2, w: w - 0.022, d: d - 0.022 }
      x += w
      return key
    })
    z += d
    return out
  })
}

function Keyboard() {
  const keys = useMemo(layout, [])
  const legends = useMemo(
    () =>
      canvasTexture(1360, 490, (g, w) => {
        const k = w / AREA.w
        g.fillStyle = 'rgba(225,232,232,0.8)'
        g.textAlign = 'center'
        g.textBaseline = 'middle'
        keys.forEach((key) => {
          g.font = `${key.label.length > 1 ? 18 : 27}px Inter`
          g.fillText(key.label, (key.x + AREA.w / 2) * k, (key.z - AREA.z) * k)
        })
      }),
    [keys],
  )
  const mesh = useRef()
  useLayoutEffect(() => {
    const m = new THREE.Matrix4()
    keys.forEach((k, i) => mesh.current.setMatrixAt(i, m.makeScale(k.w, 0.018, k.d).setPosition(k.x, 0.006, k.z)))
    mesh.current.instanceMatrix.needsUpdate = true
  }, [keys])
  return (
    <group>
      <mesh rotation-x={-Math.PI / 2} position={[0, 0.0015, AREA.z + AREA.d / 2]}>
        <planeGeometry args={[AREA.w + 0.05, AREA.d + 0.05]} />
        <meshStandardMaterial color="#565c5e" metalness={0.5} roughness={0.55} />
      </mesh>
      <instancedMesh ref={mesh} args={[null, null, keys.length]} frustumCulled={false}>
        <boxGeometry />
        <meshStandardMaterial color="#111516" roughness={0.6} />
      </instancedMesh>
      <mesh rotation-x={-Math.PI / 2} position={[0, 0.017, AREA.z + AREA.d / 2]}>
        <planeGeometry args={[AREA.w, AREA.d]} />
        <meshBasicMaterial map={legends} transparent toneMapped={false} depthWrite={false} />
      </mesh>
    </group>
  )
}

// ---------------------------------------------------------------- body
const aluminium = <meshStandardMaterial color="#c4c9ca" metalness={0.72} roughness={0.36} />

function paintLogo(g) {
  g.fillStyle = '#14191a'
  g.textAlign = 'center'
  g.textBaseline = 'middle'
  g.font = '118px "Libre Caslon Text"'
  g.fillText('KS', 128, 138)
}

function Model({ lid }) {
  const geo = useMemo(
    () => ({ base: slab(W, DEPTH, 0.13, 0.095), lid: slab(W, LID_H, 0.12, 0.052), bezel: slab(W - 0.035, LID_H - 0.035, 0.1, 0.01, 0.002) }),
    [],
  )
  const logo = useMemo(() => canvasTexture(256, 256, paintLogo), [])
  return (
    <group>
      <mesh geometry={geo.base} rotation-x={Math.PI / 2} position={[0, -0.0475, DEPTH / 2]}>
        {aluminium}
      </mesh>
      <Keyboard />
      {/* trackpad */}
      <mesh rotation-x={-Math.PI / 2} position={[0, 0.002, 1.56]}>
        <planeGeometry args={[1.24, 0.78]} />
        <meshStandardMaterial color="#adb3b5" metalness={0.7} roughness={0.25} />
      </mesh>
      {/* opening notch */}
      <mesh position={[0, -0.022, DEPTH - 0.004]}>
        <boxGeometry args={[0.46, 0.044, 0.012]} />
        <meshStandardMaterial color="#8b9193" metalness={0.7} roughness={0.3} />
      </mesh>
      {/* ports */}
      {[-1, 1].map((side) =>
        [0.24, 0.4, 0.55].map((z, i) => (
          <mesh key={`${side}${z}`} position={[(side * W) / 2 - side * 0.002, -0.048, z]}>
            <boxGeometry args={[0.01, 0.03, i ? 0.085 : 0.13]} />
            <meshStandardMaterial color="#15191a" roughness={0.5} />
          </mesh>
        )),
      )}
      {/* hinge */}
      <mesh rotation-z={Math.PI / 2} position={[0, -0.02, 0.02]}>
        <cylinderGeometry args={[0.045, 0.045, W * 0.82, 16]} />
        <meshStandardMaterial color="#202527" metalness={0.6} roughness={0.4} />
      </mesh>
      <group ref={lid}>
        <mesh geometry={geo.lid} position={[0, LID_H / 2, 0]}>
          {aluminium}
        </mesh>
        <mesh geometry={geo.bezel} position={[0, LID_H / 2, 0.025]}>
          <meshStandardMaterial color="#080b0c" roughness={0.28} />
        </mesh>
        <mesh position={[0, SCREEN.y, 0.0315]} material={screenMaterial}>
          <planeGeometry args={[SCREEN.w, SCREEN.h]} />
        </mesh>
        <mesh position={[0, LID_H - 0.062, 0.0315]}>
          <circleGeometry args={[0.017, 16]} />
          <meshStandardMaterial color="#1d2b33" roughness={0.1} metalness={0.8} />
        </mesh>
        <mesh position={[0, LID_H / 2 + 0.04, -0.0285]} rotation-y={Math.PI}>
          <planeGeometry args={[0.55, 0.55]} />
          <meshBasicMaterial map={logo} transparent toneMapped={false} />
        </mesh>
      </group>
    </group>
  )
}

export function Laptop() {
  const root = useRef()
  const lid = useRef()
  const gl = useThree((s) => s.gl)
  const tmp = useMemo(
    () => ({ pos: new THREE.Vector3(), quat: new THREE.Quaternion(), target: new THREE.Vector3(), flat: new THREE.Quaternion(), x: new THREE.Vector3(1, 0, 0) }),
    [],
  )
  useFrame(({ camera, size }) => {
    const { pos, quat, target, flat, x } = tmp
    let angle = laptopAt(state.frame, camera.position, pos, quat)
    const d = state.dive
    if (d > 0) {
      // end pose: lid square to the camera, screen covering the whole window
      const e = d * d * (3 - 2 * d)
      angle += (LID_ANGLE - angle) * e
      const r = viewRect(size.width, size.height, state.frame, isPortrait(size.width, size.height))
      const k = LAPTOP_SCALE
      const dist = FOCAL * Math.min((SCREEN.w * k) / r.w, (SCREEN.h * k) / r.h) * 0.99
      target.set(
        camera.position.x + ((r.x + r.w / 2 - 640) * dist) / FOCAL,
        camera.position.y - ((r.y + r.h / 2 - 360) * dist) / FOCAL - SCREEN.y * k,
        camera.position.z - dist - 0.0315 * k,
      )
      flat.setFromAxisAngle(x, LID_ANGLE - Math.PI / 2)
      pos.lerp(target, e)
      quat.slerp(flat, e)
    }
    root.current.position.copy(pos)
    root.current.quaternion.copy(quat)
    lid.current.rotation.x = Math.PI / 2 - angle
    const [gx, ga] = glareAt(state.frame)
    screenMaterial.uniforms.uGlare.value.set(gx, ga)
    screenMaterial.uniforms.uFill.value = THREE.MathUtils.smoothstep(d, 0.55, 0.98)
    gl.getDrawingBufferSize(screenMaterial.uniforms.uRes.value)
  })
  return (
    <group ref={root} scale={LAPTOP_SCALE}>
      <Model lid={lid} />
    </group>
  )
}
