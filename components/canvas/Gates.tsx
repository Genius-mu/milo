'use client'

import { useRef } from 'react'
import * as THREE from 'three'
import { useFrame } from '@react-three/fiber'
import { scrollState } from '@/lib/scrollState'
import { PALETTE } from '@/lib/textures'
import { damp, fade, getAnchor, qualityTinX, vis } from './helpers'

const GATE_X = [-1.25, 0, 1.25]
const OFF = new THREE.Color('#1f5a3a')
const ON = new THREE.Color(PALETTE.malt)

/** Scene 6: the tin passes through three check gates that light up. */
export default function Gates() {
  const group = useRef<THREE.Group>(null!)
  const mats = useRef<(THREE.MeshStandardMaterial | null)[]>([])
  const glows = useRef<(THREE.Mesh | null)[]>([])
  const lit = useRef([0, 0, 0])

  useFrame((state, dt) => {
    const w = vis('quality')
    const g = group.current
    g.visible = w > 0.01
    if (!g.visible) return
    fade(g, w)
    const a = getAnchor(state)
    const t = state.clock.elapsedTime
    const tinX = qualityTinX(scrollState.sections.quality.pin)

    g.position.set(a.x, a.y - 0.05 * a.s, 0)
    g.scale.setScalar(a.s * (0.85 + 0.15 * w))

    GATE_X.forEach((x, i) => {
      const passed = tinX > x + 0.05 ? 1 : 0
      lit.current[i] = damp(lit.current[i], passed, 6, dt)
      const m = mats.current[i]
      if (m) {
        m.color.copy(OFF).lerp(ON, lit.current[i])
        m.emissive.copy(ON).multiplyScalar(lit.current[i] * 0.5)
      }
      const glow = glows.current[i]
      if (glow) {
        glow.scale.setScalar(1 + lit.current[i] * 0.15 + Math.sin(t * 3 + i) * 0.02 * lit.current[i])
        ;(glow.material as THREE.MeshBasicMaterial).userData.opacity = lit.current[i] * 0.25
      }
    })
  })

  return (
    <group ref={group}>
      {GATE_X.map((x, i) => (
        <group key={i} position={[x, 0, 0]} rotation={[0, Math.PI / 2 - 0.35, 0]}>
          <mesh>
            <torusGeometry args={[0.72, 0.045, 16, 80]} />
            <meshStandardMaterial
              ref={(m) => {
                mats.current[i] = m
              }}
              color={OFF}
              metalness={0.4}
              roughness={0.3}
            />
          </mesh>
          <mesh
            ref={(m) => {
              glows.current[i] = m
            }}
          >
            <torusGeometry args={[0.72, 0.12, 12, 80]} />
            <meshBasicMaterial color={PALETTE.malt} transparent opacity={0} depthWrite={false} blending={THREE.AdditiveBlending} />
          </mesh>
        </group>
      ))}
      {/* floor line */}
      <mesh position={[0, -0.75, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[4.6, 0.04]} />
        <meshBasicMaterial color={PALETTE.malt} transparent opacity={0.5} />
      </mesh>
    </group>
  )
}
