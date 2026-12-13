// The whole animation is a pure function of scroll progress, so it reverses cleanly.
// Keyframes are measured from the reference video (1280x720, 24fps, frames 0-119).
import * as THREE from 'three'
import poses from './poses.json'

export const FOV = 30
export const FOCAL = 360 / Math.tan(THREE.MathUtils.degToRad(FOV / 2))
export const CAM_Z = FOCAL / 100 // 100 design px = 1 unit on the z=0 plane
export const WALL_Z = -3
export const LAPTOP_SCALE = 0.75

// Scroll progress boundaries
export const P_VIDEO_END = 0.8 // 0..this = the five seconds of the video
export const P_DIVE_END = 0.93 // screen grows to fill the window
export const SCROLL_SCREENS = 6

export const state = { p: 0, frame: 0, dive: 0 }

export function setProgress(p) {
  state.p = p
  state.frame = Math.min(p / P_VIDEO_END, 1) * 119
  state.dive = THREE.MathUtils.clamp((p - P_VIDEO_END) / (P_DIVE_END - P_VIDEO_END), 0, 1)
}

// Cubic Hermite through unevenly spaced keys: [frame, ...values]
export function track(keys, f) {
  const n = keys.length
  if (f <= keys[0][0]) return keys[0].slice(1)
  if (f >= keys[n - 1][0]) return keys[n - 1].slice(1)
  let i = 0
  while (keys[i + 1][0] < f) i++
  const a = keys[i]
  const b = keys[i + 1]
  const h = b[0] - a[0]
  const t = (f - a[0]) / h
  const t2 = t * t
  const t3 = t2 * t
  return a.slice(1).map((va, k) => {
    const j = k + 1
    const vb = b[j]
    const slope = (vb - va) / h
    const tangent = (m) => {
      if (m === 0 || m === n - 1) return slope
      const l = (keys[m][j] - keys[m - 1][j]) / (keys[m][0] - keys[m - 1][0])
      const r = (keys[m + 1][j] - keys[m][j]) / (keys[m + 1][0] - keys[m][0])
      return l * r <= 0 ? 0 : (l + r) / 2
    }
    return (
      (2 * t3 - 3 * t2 + 1) * va +
      (t3 - 2 * t2 + t) * h * tangent(i) +
      (-2 * t3 + 3 * t2) * vb +
      (t3 - t2) * h * tangent(i + 1)
    )
  })
}

// Screen transform of each layer relative to frame 0: screen = s * p + t
const wallTrack = [
  [0, 1, 0, 0], [12, 1.021, -13, -5], [24, 1.054, -32, -14], [36, 1.097, -57, -24], [48, 1.15, -88, -37],
  [60, 1.219, -128, -54], [72, 1.286, -167, -68], [84, 1.342, -201, -85], [96, 1.399, -239, -106], [119, 1.51, -308, -143],
]
const manTrack = [
  [0, 1, 0, 0], [12, 1.032, -22, -8], [24, 1.084, -54, -26], [36, 1.15, -99, -43], [48, 1.239, -163, -63],
  [60, 1.36, -235, -104], [72, 1.473, -295, -161], [96, 1.62, -387, -211], [119, 1.73, -455, -250],
]
const badgeTrack = [
  [0, 1033, 160, 1], [30, 1068, 148, 1.095], [54, 1121, 130, 1.25], [72, 1167, 115, 1.43], [90, 1207, 100, 1.56], [119, 1250, 84, 1.73],
]
// Blur of everything behind the laptop (px at 1280 wide) and its brightness
const focusTrack = [[0, 0, 1], [48, 0, 1], [60, 1.2, 0.98], [78, 3.5, 0.94], [96, 7, 0.9], [119, 11, 0.86]]
// Diagonal reflection sweeping across the glass: position, strength
const glareTrack = [[0, -0.4, 0], [74, -0.2, 0], [82, 0.15, 0.14], [90, 0.5, 0.15], [98, 1.15, 0.08], [108, 1.6, 0], [119, 1.5, 0]]

export const badgeAt = (f) => track(badgeTrack, f)
export const manAt = (f) => track(manTrack, f)
export const focusAt = (f) => track(focusTrack, f)
export const glareAt = (f) => track(glareTrack, f)

export function cameraAt(f, out = new THREE.Vector3()) {
  const [s, tx, ty] = track(wallTrack, f)
  const wallDist = CAM_Z - WALL_Z
  const dist = wallDist / s
  return out.set(
    (-(tx - 640 * (1 - s)) * dist) / FOCAL,
    ((ty - 360 * (1 - s)) * dist) / FOCAL,
    CAM_Z - (wallDist - dist),
  )
}

// World position of a design pixel at depth z, as framed on frame 0
export const unit = (z) => (CAM_Z - z) / FOCAL
export const at = (px, py, z) => [(px - 640) * unit(z), (360 - py) * unit(z), z]

// Which part of the 1280x720 design frame the window shows.
export const isPortrait = (vw, vh) => 720 * (vw / vh) < 900

export function viewRect(vw, vh, frame) {
  const aspect = vw / vh
  if (aspect >= 16 / 9) {
    const h = 1280 / aspect
    return { x: 0, y: (720 - h) * 0.55, w: 1280, h }
  }
  let w = 720 * aspect
  if (isPortrait(vw, vh)) {
    // narrow windows: keep person + laptop in frame, extend the wall upwards
    const [needed, centre] = track([[0, 660, 675], [42, 690, 700], [58, 780, 690], [80, 800, 640], [119, 890, 640]], frame)
    w = Math.max(w, needed)
    const h = w / aspect
    // sit on the bottom edge of the cut-out person, which drops as the camera pushes in
    const [s, , ty] = track(manTrack, frame)
    return { x: centre - w / 2, y: h > 720 ? s * 720 + ty - h : (720 - h) / 2, w, h }
  }
  return { x: 640 - w / 2, y: 0, w, h: 720 }
}

// Laptop keys (solved from the video's screen and base corners)
const posKeys = poses.map((k) => [k.f, ...k.p.map((v) => v * LAPTOP_SCALE)])
const quatKeys = poses.map((k) => [k.f, ...k.q])
const lidKeys = poses.map((k) => [k.f, k.a])
export const LID_ANGLE = THREE.MathUtils.degToRad(95)

export function laptopAt(f, camera, pos, quat) {
  const p = track(posKeys, f)
  pos.set(p[0], p[1], p[2]).add(camera)
  quat.fromArray(track(quatKeys, f)).normalize()
  return track(lidKeys, f)[0]
}
