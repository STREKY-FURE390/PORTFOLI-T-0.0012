import { useEffect } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import { cameraAt, isPortrait, state, viewRect } from '../timeline'

// Shared camera: dolly from the video + a view window that adapts to any screen shape.
export function Rig() {
  const camera = useThree((s) => s.camera)
  const size = useThree((s) => s.size)
  useEffect(() => {
    camera.manual = true
    camera.aspect = 16 / 9
    camera.rotation.set(0, 0, 0)
  }, [camera])
  useFrame(() => {
    camera.aspect = 16 / 9
    cameraAt(state.frame, camera.position)
    const r = viewRect(size.width, size.height, state.frame, isPortrait(size.width, size.height))
    camera.setViewOffset(1280, 720, r.x, r.y, r.w, r.h)
    camera.updateMatrixWorld()
  })
  return null
}
