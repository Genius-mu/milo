'use client'

import { useMemo, useRef } from 'react'
import * as THREE from 'three'
import { useFrame } from '@react-three/fiber'
import { scrollState, smooth } from '@/lib/scrollState'
import { damp, fade, getAnchor, hash, tinMouth, vis } from './helpers'

const GLASS_H = 1.3
const MILK = new THREE.Color('#f7f1e6')
const CHOC = new THREE.Color('#7a4a2b')

/** Scene 2: powder streams from the tin into a glass of milk. */
export default function Pour() {
  const group = useRef<THREE.Group>(null!)
  const milk = useRef<THREE.Mesh>(null!)
  const milkMat = useRef<THREE.MeshStandardMaterial>(null!)
  const stream = useRef<THREE.InstancedMesh>(null!)
  const splash = useRef<THREE.InstancedMesh>(null!)

  const count = scrollState.lowPower ? 220 : 520
  const splashCount = 48
  const seeds = useMemo(
    () => Array.from({ length: count }, (_, i) => ({ phase: hash(i * 5), ox: (hash(i * 5 + 1) - 0.5) * 0.12, oz: (hash(i * 5 + 2) - 0.5) * 0.12, gate: hash(i * 5 + 3), size: 0.6 + hash(i * 5 + 4) * 0.8 })),
    [count],
  )
  const drops = useMemo(() => Array.from({ length: splashCount }, (_, i) => ({ angle: (i / splashCount) * Math.PI * 2, speed: 0.6 + hash(5000 + i * 2) * 0.8, phase: hash(5001 + i * 2) })), [])
  const dummy = useMemo(() => new THREE.Object3D(), [])
  const local = useMemo(() => new THREE.Vector3(), [])
  const fill = useRef(0)

  useFrame((state, dt) => {
    const w = vis('pour')
    const g = group.current
    g.visible = w > 0.01
    if (!g.visible) return
    fade(g, w)
    const a = getAnchor(state)
    const t = state.clock.elapsedTime
    const pin = scrollState.sections.pour.pin

    g.position.set(a.x - 0.35 * a.s, a.y - 0.8 * a.s - (1 - w) * 0.6, 0.2)
    g.scale.setScalar(a.s * (0.85 + 0.15 * w))

    // Pour intensity: ramps in, holds, then stops near the end of the scene.
    const flow = smooth((pin - 0.18) / 0.15) * (1 - smooth((pin - 0.82) / 0.12)) * w
    fill.current = damp(fill.current, 0.25 + 0.55 * smooth((pin - 0.15) / 0.7), 3, dt)
    milk.current.scale.y = fill.current
    milk.current.position.y = -GLASS_H / 2 + (GLASS_H * fill.current) / 2 + 0.03
    milkMat.current.color.copy(MILK).lerp(CHOC, smooth((pin - 0.2) / 0.55))

    // Stream: from the tin's mouth (world) to the milk surface (local).
    g.worldToLocal(local.copy(tinMouth))
    const surfaceY = -GLASS_H / 2 + GLASS_H * fill.current + 0.03
    for (let i = 0; i < count; i++) {
      const s = seeds[i]
      const k = (t * 0.85 + s.phase) % 1
      const on = s.gate < flow ? 1 : 0
      dummy.position.set(
        THREE.MathUtils.lerp(local.x, s.ox * 0.6, k) + s.ox * (1 - k) * 0.4,
        THREE.MathUtils.lerp(local.y, surfaceY, k * k),
        THREE.MathUtils.lerp(local.z, s.oz * 0.6, k),
      )
      dummy.scale.setScalar(0.022 * s.size * on)
      dummy.rotation.set(k * 6, s.phase * 6, 0)
      dummy.updateMatrix()
      stream.current.setMatrixAt(i, dummy.matrix)
    }
    stream.current.instanceMatrix.needsUpdate = true

    // Splash ring where the powder lands.
    for (let i = 0; i < splashCount; i++) {
      const d = drops[i]
      const k = (t * 1.6 + d.phase) % 1
      const r = 0.05 + k * 0.32 * d.speed
      dummy.position.set(Math.cos(d.angle) * r, surfaceY + Math.sin(k * Math.PI) * 0.22 * d.speed, Math.sin(d.angle) * r)
      dummy.scale.setScalar(0.03 * (1 - k) * (flow > 0.2 ? 1 : 0))
      dummy.updateMatrix()
      splash.current.setMatrixAt(i, dummy.matrix)
    }
    splash.current.instanceMatrix.needsUpdate = true
  })

  return (
    <group ref={group}>
      {/* glass */}
      <mesh>
        <cylinderGeometry args={[0.56, 0.46, GLASS_H, 48, 1, true]} />
        <meshPhysicalMaterial color="#ffffff" transparent opacity={0.22} roughness={0.05} metalness={0} clearcoat={1} side={THREE.DoubleSide} depthWrite={false} />
      </mesh>
      <mesh position={[0, -GLASS_H / 2 + 0.02, 0]}>
        <cylinderGeometry args={[0.46, 0.46, 0.05, 40]} />
        <meshPhysicalMaterial color="#ffffff" transparent opacity={0.35} roughness={0.05} clearcoat={1} />
      </mesh>
      {/* drink */}
      <mesh ref={milk}>
        <cylinderGeometry args={[0.52, 0.44, GLASS_H, 40]} />
        <meshStandardMaterial ref={milkMat} color={MILK} roughness={0.35} />
      </mesh>
      <instancedMesh ref={stream} args={[undefined, undefined, count]} frustumCulled={false}>
        <icosahedronGeometry args={[1, 0]} />
        <meshStandardMaterial color="#6b3f22" roughness={0.9} />
      </instancedMesh>
      <instancedMesh ref={splash} args={[undefined, undefined, splashCount]} frustumCulled={false}>
        <sphereGeometry args={[1, 8, 8]} />
        <meshStandardMaterial color="#c49a74" roughness={0.4} />
      </instancedMesh>
    </group>
  )
}
