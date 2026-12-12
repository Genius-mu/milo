'use client'

import { useMemo, useRef } from 'react'
import * as THREE from 'three'
import { useFrame } from '@react-three/fiber'
import { scrollState } from '@/lib/scrollState'
import { PALETTE, tinWrapLabel } from '@/lib/textures'
import { damp, getAnchor, vis } from './helpers'

const GAP = 1.55

/** Scene 5: grain → malt extract → powder → tin, on a moving line. */
export default function GrainLine() {
  const group = useRef<THREE.Group>(null!)
  const track = useRef<THREE.Group>(null!)
  const belt = useRef<THREE.Mesh>(null!)
  const stations = useRef<(THREE.Group | null)[]>([])
  const grains = useRef<THREE.InstancedMesh>(null!)
  const crumbs = useRef<THREE.InstancedMesh>(null!)
  const slide = useRef(0)

  const wrap = useMemo(() => tinWrapLabel(), [])
  const beltTex = useMemo(() => {
    const c = document.createElement('canvas')
    c.width = 256
    c.height = 32
    const ctx = c.getContext('2d')!
    ctx.fillStyle = '#20302a'
    ctx.fillRect(0, 0, 256, 32)
    ctx.fillStyle = '#2f453c'
    for (let x = 0; x < 256; x += 32) ctx.fillRect(x, 0, 14, 32)
    const tex = new THREE.CanvasTexture(c)
    tex.wrapS = THREE.RepeatWrapping
    tex.repeat.set(12, 1)
    return tex
  }, [])

  // Grain heads: 5 stalks x 14 grains.
  const grainCount = 70
  const crumbCount = 60
  const dummy = useMemo(() => new THREE.Object3D(), [])
  const placed = useRef(false)

  useFrame((state, dt) => {
    const w = vis('grain')
    const g = group.current
    g.visible = w > 0.01
    if (!g.visible) return
    const a = getAnchor(state)
    const t = state.clock.elapsedTime
    const { pin, step } = scrollState.sections.grain

    g.position.set(a.x, a.y - 0.1 * a.s + (1 - w) * -0.6, 0)
    g.scale.setScalar(a.s * 0.95)
    g.rotation.set(0.18, -0.25 + scrollState.pointer.x * 0.15, 0)

    // Slide the line so the active station sits in the middle.
    const pos = Math.min(3, pin * 4 - 0.5)
    slide.current = damp(slide.current, -Math.max(0, pos) * GAP, 4, dt)
    track.current.position.x = slide.current
    beltTex.offset.x = -slide.current * 0.5

    stations.current.forEach((s, i) => {
      if (!s) return
      const on = i === step
      const target = on ? 1.15 : 0.8
      s.scale.setScalar(damp(s.scale.x, target, 6, dt))
      s.position.y = 0.25 + (on ? Math.sin(t * 2) * 0.05 : 0)
      s.rotation.y += dt * (on ? 0.6 : 0.15)
    })

    if (placed.current) return
    placed.current = true

    // Static instances, placed once: grain heads and powder crumbs.
    let k = 0
    for (let stalk = 0; stalk < 5; stalk++) {
      const sx = (stalk - 2) * 0.16
      const sz = ((stalk * 7) % 3 - 1) * 0.12
      const lean = (stalk - 2) * 0.08
      for (let j = 0; j < 14; j++) {
        const y = 0.75 + j * 0.045
        dummy.position.set(sx + lean * y + (j % 2 ? 0.03 : -0.03), y, sz)
        dummy.rotation.set(0, 0, (j % 2 ? -0.5 : 0.5) + lean)
        dummy.scale.set(0.025, 0.045, 0.025)
        dummy.updateMatrix()
        grains.current.setMatrixAt(k++, dummy.matrix)
      }
    }
    grains.current.instanceMatrix.needsUpdate = true

    for (let i = 0; i < crumbCount; i++) {
      const ang = i * 2.399
      const r = 0.15 + ((i * 13) % 17) / 17 * 0.45
      dummy.position.set(Math.cos(ang) * r, 0.02 + ((i * 7) % 5) * 0.01, Math.sin(ang) * r)
      dummy.scale.setScalar(0.025)
      dummy.updateMatrix()
      crumbs.current.setMatrixAt(i, dummy.matrix)
    }
    crumbs.current.instanceMatrix.needsUpdate = true
  })

  const station = (i: number, children: React.ReactNode) => (
    <group
      key={i}
      position={[i * GAP, 0.25, 0]}
      ref={(el) => {
        stations.current[i] = el
      }}
    >
      {/* plinth */}
      <mesh position={[0, -0.05, 0]}>
        <cylinderGeometry args={[0.55, 0.6, 0.1, 40]} />
        <meshStandardMaterial color={PALETTE.green} roughness={0.4} metalness={0.2} />
      </mesh>
      {children}
    </group>
  )

  return (
    <group ref={group}>
      <group ref={track}>
        <mesh ref={belt} position={[1.5 * GAP, 0, 0]}>
          <boxGeometry args={[GAP * 5, 0.12, 0.9]} />
          <meshStandardMaterial map={beltTex} roughness={0.8} />
        </mesh>

        {station(
          0,
          <group>
            {[0, 1, 2, 3, 4].map((s) => (
              <mesh key={s} position={[(s - 2) * 0.16 + (s - 2) * 0.03, 0.42, ((s * 7) % 3 - 1) * 0.12]} rotation={[0, 0, (s - 2) * 0.08]}>
                <cylinderGeometry args={[0.012, 0.016, 0.85, 6]} />
                <meshStandardMaterial color="#c9a45c" roughness={0.8} />
              </mesh>
            ))}
            <instancedMesh ref={grains} args={[undefined, undefined, grainCount]} frustumCulled={false}>
              <sphereGeometry args={[1, 10, 10]} />
              <meshStandardMaterial color="#e3b960" roughness={0.6} />
            </instancedMesh>
          </group>,
        )}

        {station(
          1,
          <mesh position={[0, 0.5, 0]} scale={[0.42, 0.5, 0.42]}>
            <sphereGeometry args={[1, 48, 48]} />
            <meshPhysicalMaterial color="#a8561a" roughness={0.08} clearcoat={1} clearcoatRoughness={0.05} transmission={0} />
          </mesh>,
        )}

        {station(
          2,
          <group>
            <mesh position={[0, 0.28, 0]}>
              <coneGeometry args={[0.48, 0.55, 40]} />
              <meshStandardMaterial color="#6b4026" roughness={0.95} />
            </mesh>
            <instancedMesh ref={crumbs} args={[undefined, undefined, crumbCount]} frustumCulled={false}>
              <icosahedronGeometry args={[1, 0]} />
              <meshStandardMaterial color="#7d4b2c" roughness={0.9} />
            </instancedMesh>
          </group>,
        )}

        {station(
          3,
          <group position={[0, 0.48, 0]}>
            <mesh>
              <cylinderGeometry args={[0.36, 0.36, 0.9, 40, 1, true]} />
              <meshStandardMaterial map={wrap} roughness={0.35} />
            </mesh>
            <mesh position={[0, 0.47, 0]}>
              <cylinderGeometry args={[0.375, 0.375, 0.06, 40]} />
              <meshStandardMaterial color="#d9dde0" metalness={1} roughness={0.3} />
            </mesh>
            <mesh position={[0, -0.46, 0]}>
              <cylinderGeometry args={[0.365, 0.365, 0.03, 40]} />
              <meshStandardMaterial color="#d9dde0" metalness={1} roughness={0.3} />
            </mesh>
          </group>,
        )}
      </group>
    </group>
  )
}
