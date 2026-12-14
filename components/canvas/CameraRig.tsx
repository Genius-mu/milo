'use client'

import { useMemo, useRef } from 'react'
import * as THREE from 'three'
import { useFrame } from '@react-three/fiber'
import { INSIDE, immersion, updateImmersion } from '@/lib/immersion'
import { scrollState } from '@/lib/scrollState'
import { getAnchor } from './helpers'

const HOME = new THREE.Vector3(0, 0, 8)

/**
 * One camera for the whole page. It rests in front of the stage, rises over the
 * glass to let you stir, dives into the drink, drifts around inside it, and comes
 * back out — no cuts, only the liquid veil at the two jumps between worlds.
 */
export default function CameraRig() {
  const pos = useMemo(() => HOME.clone(), [])
  const look = useMemo(() => new THREE.Vector3(), [])
  const tPos = useMemo(() => new THREE.Vector3(), [])
  const tLook = useMemo(() => new THREE.Vector3(), [])
  const over = useMemo(() => new THREE.Vector3(), [])
  const overLook = useMemo(() => new THREE.Vector3(), [])
  const wasInside = useRef(false)

  // Negative priority: runs before every other useFrame, so they all see this frame's camera.
  useFrame((state, dt) => {
    updateImmersion()
    const cam = state.camera
    const t = state.clock.elapsedTime
    const a = getAnchor(state)
    const px = scrollState.pointer.x
    const py = scrollState.pointer.y

    if (immersion.inDrink) {
      // Inside the drink: same framing as home, slowly drifting like we're floating.
      tLook.copy(INSIDE)
      tPos.copy(INSIDE).add(HOME)
      tPos.x += Math.sin(t * 0.21) * 0.35 + px * 0.3
      tPos.y += Math.sin(t * 0.17) * 0.25 + py * 0.2
      tLook.x += px * 0.15
    } else {
      // Above the glass: look down at the surface, with the glass sitting where the 3D usually sits.
      const S = immersion.surface
      const height = THREE.MathUtils.lerp(a.mobile ? 3.9 : 2.9, 0.18, immersion.dive) * a.s
      const spread = 1 - immersion.dive
      overLook.copy(S)
      if (a.mobile) overLook.z += height * 0.16 * spread
      else overLook.x -= height * 0.3 * (a.vw / a.vh) * 0.42 * spread
      over.set(overLook.x, S.y + height, overLook.z + 0.35 * a.s * spread + 0.01)

      tPos.copy(HOME).lerp(over, immersion.overhead)
      tLook.set(0, 0, 0).lerp(overLook, immersion.overhead)
      // a breath of parallax at rest
      tPos.x += px * 0.12 * (1 - immersion.overhead)
      tPos.y += py * 0.08 * (1 - immersion.overhead)
    }

    // Jumping between worlds happens behind the veil, so snap instead of gliding.
    if (immersion.inDrink !== wasInside.current) {
      pos.copy(tPos)
      look.copy(tLook)
      wasInside.current = immersion.inDrink
    } else {
      const k = 1 - Math.exp(-dt * 7)
      pos.lerp(tPos, k)
      look.lerp(tLook, k)
    }
    cam.position.copy(pos)
    cam.lookAt(look)
  }, -10)

  return null
}
