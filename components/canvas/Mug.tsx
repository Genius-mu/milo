'use client'

import { useMemo, useRef } from 'react'
import * as THREE from 'three'
import { useFrame } from '@react-three/fiber'
import { scrollState } from '@/lib/scrollState'
import { PALETTE } from '@/lib/textures'
import { damp, fade, getAnchor, hash, vis } from './helpers'

/** Scene 11: hot mug → iced glass → crunchy top. */
export default function Mug() {
  const group = useRef<THREE.Group>(null!)
  const mug = useRef<THREE.Group>(null!)
  const glass = useRef<THREE.Group>(null!)
  const steam = useRef<THREE.InstancedMesh>(null!)
  const ice = useRef<THREE.Group>(null!)
  const rain = useRef<THREE.InstancedMesh>(null!)
  const heap = useRef<THREE.Mesh>(null!)
  const mix = useRef({ hot: 1, cold: 0, crunch: 0 })

  const mugGeo = useMemo(() => {
    const pts: THREE.Vector2[] = []
    pts.push(new THREE.Vector2(0, -0.6))
    pts.push(new THREE.Vector2(0.5, -0.6))
    pts.push(new THREE.Vector2(0.56, -0.5))
    pts.push(new THREE.Vector2(0.6, 0.55))
    pts.push(new THREE.Vector2(0.54, 0.58))
    pts.push(new THREE.Vector2(0.52, -0.45))
    pts.push(new THREE.Vector2(0, -0.45))
    return new THREE.LatheGeometry(pts, 64)
  }, [])

  const steamCount = 18
  const rainCount = scrollState.lowPower ? 60 : 140
  const seeds = useMemo(() => Array.from({ length: Math.max(steamCount, rainCount) }, (_, i) => ({ a: hash(i * 4) * Math.PI * 2, r: hash(i * 4 + 1) * 0.35, p: hash(i * 4 + 2), s: 0.5 + hash(i * 4 + 3) })), [rainCount])
  const dummy = useMemo(() => new THREE.Object3D(), [])

  useFrame((state, dt) => {
    const w = vis('yourway')
    const g = group.current
    g.visible = w > 0.01
    if (!g.visible) return
    fade(g, w)
    const a = getAnchor(state)
    const t = state.clock.elapsedTime
    const step = scrollState.sections.yourway.step

    g.position.set(a.x, a.y - 0.1 * a.s + (1 - w) * -0.6, 0)
    g.scale.setScalar(a.s * 1.05)
    g.rotation.set(0.25 - scrollState.pointer.y * 0.1, -0.4 + scrollState.pointer.x * 0.3 + t * 0.1, 0)

    const m = mix.current
    m.hot = damp(m.hot, step === 0 ? 1 : 0, 6, dt)
    m.cold = damp(m.cold, step >= 1 ? 1 : 0, 6, dt)
    m.crunch = damp(m.crunch, step === 2 ? 1 : 0, 4, dt)

    mug.current.scale.setScalar(Math.max(0.001, m.hot))
    glass.current.scale.setScalar(Math.max(0.001, m.cold))

    // steam
    for (let i = 0; i < steamCount; i++) {
      const s = seeds[i]
      const k = (t * 0.35 + s.p) % 1
      dummy.position.set(Math.cos(s.a) * s.r * 0.6 + Math.sin(t + i) * 0.05, 0.6 + k * 1.1, Math.sin(s.a) * s.r * 0.6)
      dummy.scale.setScalar((0.06 + k * 0.14) * m.hot * Math.sin(k * Math.PI))
      dummy.updateMatrix()
      steam.current.setMatrixAt(i, dummy.matrix)
    }
    steam.current.instanceMatrix.needsUpdate = true

    // ice bob
    ice.current.visible = m.cold > 0.05 && m.crunch < 0.9
    ice.current.children.forEach((cube, i) => {
      cube.position.y = 0.42 + Math.sin(t * 1.5 + i) * 0.03
      cube.rotation.y = t * 0.3 + i
    })

    // crunchy rain + growing heap
    for (let i = 0; i < rainCount; i++) {
      const s = seeds[i]
      const k = (t * 0.6 + s.p) % 1
      dummy.position.set(Math.cos(s.a) * s.r, 1.6 - k * 1.05, Math.sin(s.a) * s.r)
      dummy.scale.setScalar(0.03 * s.s * m.crunch)
      dummy.rotation.set(k * 5, s.a, 0)
      dummy.updateMatrix()
      rain.current.setMatrixAt(i, dummy.matrix)
    }
    rain.current.instanceMatrix.needsUpdate = true
    heap.current.scale.set(m.crunch, Math.max(0.001, m.crunch), m.crunch)
  })

  return (
    <group ref={group}>
      {/* hot: ceramic mug */}
      <group ref={mug}>
        <mesh geometry={mugGeo}>
          <meshStandardMaterial color={PALETTE.milk} roughness={0.25} side={THREE.DoubleSide} />
        </mesh>
        <mesh position={[0.66, 0.05, 0]} rotation={[0, 0, 0]}>
          <torusGeometry args={[0.24, 0.06, 16, 32, Math.PI * 1.3]} />
          <meshStandardMaterial color={PALETTE.milk} roughness={0.25} />
        </mesh>
        <mesh position={[0, 0.45, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <circleGeometry args={[0.53, 48]} />
          <meshStandardMaterial color="#6e4026" roughness={0.3} />
        </mesh>
        <mesh position={[0, -0.05, 0.6]}>
          <boxGeometry args={[0.5, 0.08, 0.02]} />
          <meshStandardMaterial color={PALETTE.green} />
        </mesh>
      </group>

      {/* cold: tall glass with ice */}
      <group ref={glass}>
        <mesh>
          <cylinderGeometry args={[0.5, 0.42, 1.25, 48, 1, true]} />
          <meshPhysicalMaterial color="#ffffff" transparent opacity={0.22} roughness={0.05} clearcoat={1} side={THREE.DoubleSide} depthWrite={false} />
        </mesh>
        <mesh position={[0, -0.08, 0]}>
          <cylinderGeometry args={[0.46, 0.4, 1.0, 40]} />
          <meshStandardMaterial color="#8a5634" roughness={0.3} />
        </mesh>
        <group ref={ice}>
          {[0, 1, 2].map((i) => (
            <mesh key={i} position={[Math.cos(i * 2.1) * 0.2, 0.42, Math.sin(i * 2.1) * 0.2]}>
              <boxGeometry args={[0.22, 0.22, 0.22]} />
              <meshPhysicalMaterial color="#e8f6ff" transparent opacity={0.55} roughness={0.05} clearcoat={1} />
            </mesh>
          ))}
        </group>
        <mesh ref={heap} position={[0, 0.42, 0]}>
          <coneGeometry args={[0.42, 0.45, 40]} />
          <meshStandardMaterial color="#6b4026" roughness={0.95} />
        </mesh>
      </group>

      <instancedMesh ref={steam} args={[undefined, undefined, steamCount]} frustumCulled={false}>
        <sphereGeometry args={[1, 12, 12]} />
        <meshBasicMaterial color="#ffffff" transparent opacity={0.22} depthWrite={false} />
      </instancedMesh>
      <instancedMesh ref={rain} args={[undefined, undefined, rainCount]} frustumCulled={false}>
        <icosahedronGeometry args={[1, 0]} />
        <meshStandardMaterial color="#6b4026" roughness={0.9} />
      </instancedMesh>
    </group>
  )
}
