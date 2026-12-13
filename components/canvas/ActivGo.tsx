'use client'

import { useMemo, useRef } from 'react'
import * as THREE from 'three'
import { useFrame } from '@react-three/fiber'
import { scrollState } from '@/lib/scrollState'
import { PALETTE } from '@/lib/textures'
import { damp, fade, getAnchor, vis } from './helpers'

const MAX = 12

/** Scene 4: a PROTOMALT core with vitamin + mineral orbs in orbit. */
export default function ActivGo() {
  const group = useRef<THREE.Group>(null!)
  const core = useRef<THREE.Mesh>(null!)
  const halo = useRef<THREE.Sprite>(null!)
  const orbs = useRef<(THREE.Mesh | null)[]>([])
  const rings = useRef<(THREE.Mesh | null)[]>([])
  const hovered = useRef(-1)

  const orbits = useMemo(
    () =>
      Array.from({ length: MAX }, (_, i) => ({
        radius: 1.25 + (i % 3) * 0.28,
        tiltX: 0.9 + ((i * 37) % 10) * 0.07,
        tiltZ: (i * 0.71) % Math.PI,
        speed: 0.35 + (i % 4) * 0.08,
        offset: (i / MAX) * Math.PI * 2,
      })).map((o) => ({ ...o, euler: new THREE.Euler(o.tiltX, 0, o.tiltZ) })),
    [],
  )
  const vitaminMat = useMemo(() => new THREE.MeshStandardMaterial({ transparent: true, color: PALETTE.malt, emissive: '#c77c00', emissiveIntensity: 0.25, roughness: 0.25, metalness: 0.2 }), [])
  const mineralMat = useMemo(() => new THREE.MeshStandardMaterial({ transparent: true, color: '#f4f1ea', emissive: '#ffffff', emissiveIntensity: 0.08, roughness: 0.2, metalness: 0.5 }), [])
  const tmp = useMemo(() => new THREE.Vector3(), [])
  // A soft radial glow (a flat disc with a hard edge looked cheap).
  const glow = useMemo(() => {
    const c = document.createElement('canvas')
    c.width = c.height = 128
    const ctx = c.getContext('2d')!
    const g = ctx.createRadialGradient(64, 64, 0, 64, 64, 64)
    g.addColorStop(0, 'rgba(255,255,255,1)')
    g.addColorStop(0.45, 'rgba(255,255,255,0.45)')
    g.addColorStop(1, 'rgba(255,255,255,0)')
    ctx.fillStyle = g
    ctx.fillRect(0, 0, 128, 128)
    return new THREE.CanvasTexture(c)
  }, [])

  useFrame((state, dt) => {
    const w = vis('activgo')
    const g = group.current
    g.visible = w > 0.01
    if (!g.visible) return
    fade(g, w)
    const a = getAnchor(state)
    const t = state.clock.elapsedTime
    const n = scrollState.orbCount
    const active = scrollState.sections.activgo.step

    g.position.set(a.x, a.y + (1 - w) * -0.8, 0)
    g.scale.setScalar(a.s * (0.7 + 0.3 * w))
    g.rotation.y = scrollState.pointer.x * 0.3
    g.rotation.x = -scrollState.pointer.y * 0.15

    const pulse = 1 + Math.sin(t * 2.2) * 0.03
    core.current.scale.setScalar(0.55 * pulse)
    halo.current.scale.setScalar(2.7 * (1 + Math.sin(t * 2.2) * 0.04))

    for (let i = 0; i < MAX; i++) {
      const orb = orbs.current[i]
      const ring = rings.current[i]
      if (!orb || !ring) continue
      const on = i < n
      orb.visible = ring.visible = on
      if (!on) continue
      const o = orbits[i]
      const ang = o.offset + t * o.speed * (scrollState.reducedMotion ? 0.2 : 1)
      tmp.set(Math.cos(ang) * o.radius, 0, Math.sin(ang) * o.radius)
      tmp.applyEuler(o.euler)
      orb.position.copy(tmp)
      const big = i === active || i === hovered.current
      const target = big ? 0.24 : 0.14
      orb.scale.setScalar(damp(orb.scale.x, target, 8, dt))
      orb.material = scrollState.orbKinds[i] ? vitaminMat : mineralMat
    }
  })

  return (
    <group ref={group}>
      <mesh ref={core}>
        <icosahedronGeometry args={[1, 5]} />
        <meshStandardMaterial color={PALETTE.malt} emissive="#e08a00" emissiveIntensity={0.6} roughness={0.3} metalness={0.3} />
      </mesh>
      <sprite ref={halo}>
        <spriteMaterial map={glow} color={PALETTE.malt} transparent opacity={0.4} depthWrite={false} blending={THREE.AdditiveBlending} />
      </sprite>
      {Array.from({ length: MAX }, (_, i) => (
        <group key={i}>
          <mesh
            ref={(m) => {
              orbs.current[i] = m
            }}
            onPointerOver={(e) => {
              e.stopPropagation()
              hovered.current = i
              document.body.style.cursor = 'pointer'
            }}
            onPointerOut={() => {
              hovered.current = -1
              document.body.style.cursor = ''
            }}
          >
            <icosahedronGeometry args={[1, 3]} />
          </mesh>
          <group rotation={orbits[i].euler}>
            <mesh
              ref={(m) => {
                rings.current[i] = m
              }}
              rotation={[Math.PI / 2, 0, 0]}
            >
              <torusGeometry args={[orbits[i].radius, 0.004, 6, 96]} />
              <meshBasicMaterial color="#ffffff" transparent opacity={0.14} />
            </mesh>
          </group>
        </group>
      ))}
    </group>
  )
}
