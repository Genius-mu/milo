'use client'

import { useMemo, useRef } from 'react'
import * as THREE from 'three'
import { useFrame } from '@react-three/fiber'
import { scrollState } from '@/lib/scrollState'
import { ballTexture, PALETTE } from '@/lib/textures'
import { fade, getAnchor, vis } from './helpers'

/** Scene 9: a ball bouncing through, with energy streaks. */
export default function Ball() {
  const group = useRef<THREE.Group>(null!)
  const ball = useRef<THREE.Mesh>(null!)
  const shadow = useRef<THREE.Mesh>(null!)
  const streaks = useRef<(THREE.Mesh | null)[]>([])
  const tex = useMemo(() => ballTexture(), [])

  useFrame((state) => {
    const w = vis('champions')
    const g = group.current
    g.visible = w > 0.01
    if (!g.visible) return
    fade(g, w)
    const a = getAnchor(state)
    const t = state.clock.elapsedTime * (scrollState.reducedMotion ? 0.3 : 1)
    const p = scrollState.sections.champions.p

    g.position.set(a.x, a.y, 0)
    g.scale.setScalar(a.s * (0.8 + 0.2 * w))

    const bounce = Math.abs(Math.sin(t * 2.6))
    const y = -0.85 + bounce * 1.5
    const squash = bounce < 0.12 ? 1 - (0.12 - bounce) * 1.6 : 1
    ball.current.position.set(Math.sin(t * 0.8) * 0.5 + (p - 0.5) * 1.2, y, 0)
    ball.current.scale.set(0.6 / Math.sqrt(squash), 0.6 * squash, 0.6 / Math.sqrt(squash))
    ball.current.rotation.z = -t * 2.2
    ball.current.rotation.x = t * 0.7

    shadow.current.position.x = ball.current.position.x
    shadow.current.scale.setScalar(0.5 + (1 - bounce) * 0.5)
    ;(shadow.current.material as THREE.MeshBasicMaterial).userData.opacity = 0.15 + (1 - bounce) * 0.25

    streaks.current.forEach((s, i) => {
      if (!s) return
      const k = (t * 0.9 + i * 0.33) % 1
      s.position.set(1.8 - k * 4, -0.2 + i * 0.45, -0.4)
      ;(s.material as THREE.MeshBasicMaterial).userData.opacity = Math.sin(k * Math.PI) * 0.7
    })
  })

  return (
    <group ref={group}>
      <mesh ref={ball}>
        <sphereGeometry args={[1, 64, 64]} />
        <meshStandardMaterial map={tex} roughness={0.7} />
      </mesh>
      <mesh ref={shadow} position={[0, -1.47, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[0.6, 32]} />
        <meshBasicMaterial color="#000000" transparent opacity={0.3} depthWrite={false} />
      </mesh>
      {[0, 1, 2].map((i) => (
        <mesh
          key={i}
          ref={(m) => {
            streaks.current[i] = m
          }}
        >
          <planeGeometry args={[1.4, 0.05]} />
          <meshBasicMaterial color={PALETTE.malt} transparent opacity={0} depthWrite={false} />
        </mesh>
      ))}
    </group>
  )
}
