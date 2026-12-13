'use client'

import { useEffect, useMemo, useRef, useState } from 'react'
import * as THREE from 'three'
import { useFrame } from '@react-three/fiber'
import type { PackShape } from '@/content/types'
import { scrollState, scrollToStep } from '@/lib/scrollState'
import { packLabel, PALETTE, tinWrapLabel } from '@/lib/textures'
import { damp, fade, getAnchor, vis } from './helpers'

const SIZES: Record<Exclude<PackShape, 'tin'>, [number, number, number]> = {
  sachet: [0.72, 0.95, 0.06],
  pouch: [0.78, 1.08, 0.22],
  rtd: [0.46, 0.92, 0.3],
  box: [0.78, 1.08, 0.26],
  bag: [0.82, 1.0, 0.26],
  bar: [0.98, 0.32, 0.09],
  cube: [0.58, 0.58, 0.58],
}

function PackMesh({ shape, name }: { shape: PackShape; name: string }) {
  const mats = useMemo(() => {
    if (shape === 'tin') return null
    const [w, h] = SIZES[shape]
    const face = packLabel(name, { w: 512, h: Math.round(512 * (h / w)) })
    const side = new THREE.MeshStandardMaterial({ color: PALETTE.green, roughness: 0.4, metalness: shape === 'sachet' || shape === 'bag' ? 0.35 : 0.05 })
    const front = new THREE.MeshStandardMaterial({ map: face, roughness: 0.35, metalness: shape === 'sachet' || shape === 'bag' ? 0.25 : 0.05 })
    return [side, side, side, side, front, front]
  }, [shape, name])
  const wrap = useMemo(() => (shape === 'tin' ? tinWrapLabel() : null), [shape])

  if (shape === 'tin') {
    return (
      <group>
        <mesh>
          <cylinderGeometry args={[0.4, 0.4, 1.0, 48, 1, true]} />
          <meshStandardMaterial map={wrap} roughness={0.35} />
        </mesh>
        {[0.51, -0.51].map((y) => (
          <mesh key={y} position={[0, y, 0]}>
            <cylinderGeometry args={[0.41, 0.41, 0.04, 48]} />
            <meshStandardMaterial color="#d9dde0" metalness={1} roughness={0.3} />
          </mesh>
        ))}
      </group>
    )
  }
  const [w, h, d] = SIZES[shape]
  return (
    <group>
      <mesh material={mats!}>
        <boxGeometry args={[w, h, d]} />
      </mesh>
      {shape === 'rtd' && (
        <mesh position={[w * 0.25, h / 2 + 0.16, 0]} rotation={[0, 0, -0.15]}>
          <cylinderGeometry args={[0.025, 0.025, 0.4, 10]} />
          <meshStandardMaterial color={PALETTE.cream} />
        </mesh>
      )}
    </group>
  )
}

/** Scene 10: a carousel of every pack. Scroll turns it; tap a pack to jump to it. */
export default function Packs() {
  const group = useRef<THREE.Group>(null!)
  const wheel = useRef<THREE.Group>(null!)
  const items = useRef<(THREE.Group | null)[]>([])
  const spins = useRef<number[]>([])
  const angle = useRef(0)
  const [packs, setPacks] = useState(() => scrollState.packShapes.map((shape, i) => ({ shape, name: scrollState.packNames[i] ?? '' })))

  useEffect(() => {
    const sync = () => setPacks(scrollState.packShapes.map((shape, i) => ({ shape, name: scrollState.packNames[i] ?? '' })))
    sync()
    window.addEventListener('milo:copy', sync)
    return () => window.removeEventListener('milo:copy', sync)
  }, [])

  const n = packs.length
  const radius = 1.75

  useFrame((state, dt) => {
    const w = vis('range')
    const g = group.current
    g.visible = w > 0.01
    if (!g.visible) return
    fade(g, w)
    const a = getAnchor(state)
    const t = state.clock.elapsedTime
    const { pin, step } = scrollState.sections.range

    g.position.set(a.x, a.y - 0.1 * a.s + (1 - w) * -0.6, -0.6)
    g.scale.setScalar(a.s * 0.9)
    g.rotation.x = 0.12

    const frac = pin * n - step - 0.5
    const target = -(step + frac * 0.35) * ((Math.PI * 2) / n)
    angle.current = damp(angle.current, target, 4, dt)
    wheel.current.rotation.y = angle.current

    items.current.forEach((it, i) => {
      if (!it) return
      const active = i === step
      it.scale.setScalar(damp(it.scale.x, active ? 1.2 : 0.8, 6, dt))
      spins.current[i] = damp(spins.current[i] ?? 0, 0, 2, dt)
      it.rotation.y = (active ? Math.sin(t * 0.8) * 0.35 : 0) + (spins.current[i] ?? 0)
      it.position.y = active ? Math.sin(t * 1.6) * 0.06 : 0
    })
  })

  return (
    <group ref={group}>
      <group ref={wheel}>
        {packs.map((p, i) => {
          const ang = (i / n) * Math.PI * 2
          return (
            <group key={`${p.shape}-${p.name}-${i}`} position={[Math.sin(ang) * radius, 0, Math.cos(ang) * radius]} rotation={[0, ang, 0]}>
              <group
                ref={(el) => {
                  items.current[i] = el
                }}
                onClick={(e) => {
                  e.stopPropagation()
                  if (i === scrollState.sections.range.step) spins.current[i] = (spins.current[i] ?? 0) + Math.PI * 2
                  else scrollToStep('range', i, n)
                }}
                onPointerOver={(e) => {
                  e.stopPropagation()
                  document.body.style.cursor = 'pointer'
                }}
                onPointerOut={() => (document.body.style.cursor = '')}
              >
                <PackMesh shape={p.shape} name={p.name} />
              </group>
            </group>
          )
        })}
      </group>
      <mesh position={[0, -0.75, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[radius - 0.6, radius + 0.6, 64]} />
        <meshBasicMaterial color="#ffffff" transparent opacity={0.08} depthWrite={false} />
      </mesh>
    </group>
  )
}
