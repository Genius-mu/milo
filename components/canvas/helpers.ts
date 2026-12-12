import * as THREE from 'three'
import type { RootState } from '@react-three/fiber'
import { scrollState, smooth, type SectionId } from '@/lib/scrollState'

export const damp = THREE.MathUtils.damp
export const lerp = THREE.MathUtils.lerp

/** Repeatable 0 → 1 noise for scattering particles (pure, unlike Math.random, so it is safe in useMemo). */
export const hash = (n: number) => {
  const x = Math.sin(n * 127.1 + 311.7) * 43758.5453
  return x - Math.floor(x)
}

/**
 * Where the 3D lives on screen.
 * Desktop: the right half (text sits on the left).
 * Phone (portrait): the top half (text sits at the bottom).
 */
export function getAnchor(state: RootState) {
  const vp = state.viewport.getCurrentViewport(state.camera, [0, 0, 0])
  const aspect = vp.width / vp.height
  const mobile = aspect < 0.85
  if (mobile) {
    return { x: 0, y: vp.height * 0.2, s: Math.min(0.78, vp.width / 4.6), mobile, vw: vp.width, vh: vp.height }
  }
  return { x: vp.width * 0.24, y: -0.05, s: Math.min(1.1, vp.height / 4.8, vp.width / 9), mobile, vw: vp.width, vh: vp.height }
}

/**
 * How visible a scene's 3D should be (0 → 1), with a soft ease.
 * The outgoing scene clears the stage before the next one comes in, so objects never collide.
 */
export function vis(id: SectionId) {
  if (scrollState.videoOverride[id]) return 0
  const s = scrollState.sections[id]
  return smooth(Math.min(s.w, s.v))
}

/** Shared world position of the tin's mouth (used by the pour stream). */
export const tinMouth = new THREE.Vector3(0, 10, 0)

/** The quality scene moves the tin through the gates along x. */
export const qualityTinX = (pin: number) => lerp(-2.1, 2.1, pin)
