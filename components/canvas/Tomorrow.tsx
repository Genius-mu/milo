'use client'

import { useMemo, useRef } from 'react'
import * as THREE from 'three'
import { useFrame } from '@react-three/fiber'
import { scrollState } from '@/lib/scrollState'
import { PALETTE, strawTexture } from '@/lib/textures'
import { fade, getAnchor, vis } from './helpers'

/** Scene 12: a cocoa pod, a paper straw and a recycling loop, floating. */
export default function Tomorrow() {
  const group = useRef<THREE.Group>(null!)
  const pod = useRef<THREE.Mesh>(null!)
  const straw = useRef<THREE.Mesh>(null!)
  const loop = useRef<THREE.Group>(null!)
  const strawTex = useMemo(() => strawTexture(), [])

  // Ridged cocoa pod: a lathe shape with 10 ridges pushed out.
  const podGeo = useMemo(() => {
    const pts: THREE.Vector2[] = []
    for (let i = 0; i <= 24; i++) {
      const v = i / 24
      const y = (v - 0.5) * 1.6
      const r = Math.sin(v * Math.PI) ** 0.8 * 0.5 * (1 - 0.25 * v)
      pts.push(new THREE.Vector2(Math.max(0.001, r), y))
    }
    const geo = new THREE.LatheGeometry(pts, 80)
    const pos = geo.attributes.position as THREE.BufferAttribute
    const vtx = new THREE.Vector3()
    for (let i = 0; i < pos.count; i++) {
      vtx.fromBufferAttribute(pos, i)
      const ang = Math.atan2(vtx.z, vtx.x)
      const k = 1 + 0.09 * Math.cos(ang * 10)
      pos.setXYZ(i, vtx.x * k, vtx.y, vtx.z * k)
    }
    geo.computeVertexNormals()
    return geo
  }, [])

  useFrame((state) => {
    const w = vis('tomorrow')
    const g = group.current
    g.visible = w > 0.01
    if (!g.visible) return
    fade(g, w)
    const a = getAnchor(state)
    const t = state.clock.elapsedTime * (scrollState.reducedMotion ? 0.2 : 1)
    g.position.set(a.x, a.y + (a.mobile ? 0.6 * a.s : 0) + (1 - w) * -0.6, 0)
    g.scale.setScalar(a.s * (a.mobile ? 0.72 : 1) * (0.8 + 0.2 * w))
    g.rotation.y = scrollState.pointer.x * 0.25

    pod.current.position.set(-0.75, Math.sin(t * 1.1) * 0.12, 0.2)
    pod.current.rotation.set(0.3, t * 0.4, 0.5)
    straw.current.position.set(0.85, 0.15 + Math.sin(t * 1.3 + 1) * 0.12, 0)
    straw.current.rotation.set(0.2, t * 0.3, -0.45)
    loop.current.rotation.z = -t * 0.6
    loop.current.position.y = -0.1 + Math.sin(t * 0.9 + 2) * 0.06
  })

  return (
    <group ref={group}>
      <mesh ref={pod} geometry={podGeo}>
        <meshStandardMaterial color="#c9761e" roughness={0.55} />
      </mesh>
      <mesh ref={straw}>
        <cylinderGeometry args={[0.07, 0.07, 1.7, 24, 1, true]} />
        <meshStandardMaterial map={strawTex} roughness={0.8} side={THREE.DoubleSide} />
      </mesh>
      <group ref={loop} position={[0, -0.1, -0.8]}>
        {[0, 1, 2].map((i) => (
          <group key={i} rotation={[0, 0, (i * Math.PI * 2) / 3]}>
            <mesh>
              <torusGeometry args={[1.25, 0.05, 12, 64, Math.PI * 0.55]} />
              <meshStandardMaterial color={PALETTE.green} emissive={PALETTE.green} emissiveIntensity={0.3} roughness={0.4} />
            </mesh>
            <mesh position={[Math.cos(Math.PI * 0.55) * 1.25, Math.sin(Math.PI * 0.55) * 1.25, 0]} rotation={[0, 0, Math.PI * 0.55 + Math.PI]}>
              <coneGeometry args={[0.12, 0.26, 16]} />
              <meshStandardMaterial color={PALETTE.green} emissive={PALETTE.green} emissiveIntensity={0.3} />
            </mesh>
          </group>
        ))}
      </group>
    </group>
  )
}
