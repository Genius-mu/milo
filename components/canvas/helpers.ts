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
  // Measured for the resting camera (8 units back), so it stays put while the camera moves.
  const fov = (state.camera as THREE.PerspectiveCamera).fov ?? 35
  const height = 2 * 8 * Math.tan(THREE.MathUtils.degToRad(fov / 2))
  const vp = { width: height * (state.size.width / Math.max(1, state.size.height)), height }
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

/**
 * Fade everything under `root` to `alpha` (0 → 1).
 * Each material remembers its own opacity the first time it is seen; a material whose
 * opacity animates should set `material.userData.opacity` instead of `opacity`.
 * Materials are switched to see-through once, before their first draw, so a fade never
 * forces a shader rebuild in the middle of a scroll.
 */
export function fade(root: THREE.Object3D, alpha: number) {
  root.traverse((o) => {
    const mat = (o as THREE.Mesh).material
    if (!mat) return
    for (const m of Array.isArray(mat) ? mat : [mat]) {
      const d = m.userData
      if (d.opacity === undefined) {
        d.opacity = m.opacity
        if (!m.transparent) {
          m.transparent = true
          m.needsUpdate = true
        }
      }
      m.opacity = d.opacity * alpha
    }
  })
}

/** Shared world position of the tin's mouth (used by the pour stream). */
export const tinMouth = new THREE.Vector3(0, 10, 0)

/** The quality scene moves the tin through the gates along x. */
export const qualityTinX = (pin: number) => lerp(-2.1, 2.1, pin)
