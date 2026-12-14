'use client'

import { useEffect, useMemo, useRef, useState } from 'react'
import * as THREE from 'three'
import { useFrame } from '@react-three/fiber'
import { Trail } from '@react-three/drei'
import { INSIDE, immersion } from '@/lib/immersion'
import { scrollState, smooth } from '@/lib/scrollState'
import { tagTexture } from '@/lib/textures'
import { damp, getAnchor, hash } from './helpers'

const VITAMIN = '#ffc64d'
const MINERAL = '#cfe7ff'
const UP = new THREE.Vector3(0, 1, 0)

type Orb = { label: string; vitamin: boolean }

function readOrbs(): Orb[] {
  return scrollState.orbLabels.map((label, i) => ({ label, vitamin: scrollState.orbKinds[i] ?? true }))
}

/**
 * Scene 4: Activ-Go as an atom, inside the drink.
 * The nucleus is PROTOMALT (a glowing cluster); every vitamin and mineral is an
 * electron on its own orbit, with a trail and a name tag. Scrolling walks through
 * them one by one: the active one swells and a beam ties it to the nucleus.
 * The atom assembles from far away as you arrive and collapses in a flash as you leave.
 */
export default function ActivGo() {
  const group = useRef<THREE.Group>(null!)
  const nucleus = useRef<THREE.Group>(null!)
  const coreTag = useRef<THREE.Sprite>(null!)
  const beam = useRef<THREE.Mesh>(null!)
  const electrons = useRef<(THREE.Mesh | null)[]>([])
  const tags = useRef<(THREE.Sprite | null)[]>([])
  const rings = useRef<(THREE.Mesh | null)[]>([])
  const hovered = useRef(-1)
  const grow = useRef<number[]>([])
  const [orbs, setOrbs] = useState<Orb[]>(readOrbs)
  const [core, setCore] = useState(scrollState.coreLabel)

  useEffect(() => {
    const sync = () => {
      setOrbs(readOrbs())
      setCore(scrollState.coreLabel)
    }
    sync()
    window.addEventListener('milo:copy', sync)
    return () => window.removeEventListener('milo:copy', sync)
  }, [])

  const n = orbs.length
  const orbits = useMemo(
    () =>
      orbs.map((_, i) => ({
        radius: 1.15 + (i % 3) * 0.32,
        euler: new THREE.Euler(0.35 + hash(i * 3) * 1.2, hash(i * 3 + 1) * Math.PI, hash(i * 3 + 2) * 0.9),
        speed: (0.28 + (i % 4) * 0.05) * (i % 2 ? -1 : 1),
        offset: (i / Math.max(1, orbs.length)) * Math.PI * 2,
      })),
    [orbs],
  )

  // Nucleus: a packed cluster of small spheres (fibonacci shell + a few inside).
  const nucleusParts = useMemo(() => {
    const parts: { pos: THREE.Vector3; gold: boolean }[] = []
    const count = 26
    for (let i = 0; i < count; i++) {
      const y = 1 - (i / (count - 1)) * 2
      const r = Math.sqrt(1 - y * y)
      const th = i * 2.39996
      parts.push({ pos: new THREE.Vector3(Math.cos(th) * r, y, Math.sin(th) * r).multiplyScalar(0.3 + hash(i) * 0.05), gold: i % 3 !== 0 })
    }
    for (let i = 0; i < 6; i++) parts.push({ pos: new THREE.Vector3(hash(i + 50) - 0.5, hash(i + 60) - 0.5, hash(i + 70) - 0.5).multiplyScalar(0.25), gold: i % 2 === 0 })
    return parts
  }, [])

  const goldMat = useMemo(() => new THREE.MeshStandardMaterial({ color: '#f2b632', emissive: '#f29a00', emissiveIntensity: 0.75, roughness: 0.3, metalness: 0.2 }), [])
  const creamMat = useMemo(() => new THREE.MeshStandardMaterial({ color: '#fbf3e4', emissive: '#ffe7c2', emissiveIntensity: 0.25, roughness: 0.25 }), [])
  const partGeo = useMemo(() => new THREE.SphereGeometry(0.13, 24, 16), [])
  const tmp = useMemo(() => new THREE.Vector3(), [])
  const dir = useMemo(() => new THREE.Vector3(), [])

  useFrame((state, dt) => {
    const g = group.current
    const ag = scrollState.sections.activgo
    const w = immersion.inDrink ? smooth(ag.w) : 0
    g.visible = w > 0.01
    if (!g.visible) return
    const a = getAnchor(state)
    const t = state.clock.elapsedTime * (scrollState.reducedMotion ? 0.3 : 1)

    const enter = smooth(ag.pin / 0.18)
    const leave = smooth((ag.pin - 0.8) / 0.12)
    const spread = (1 + (1 - enter) * 2.6) * (1 - leave * 0.92)
    const active = Math.min(n - 1, ag.step)

    g.position.set(INSIDE.x + a.x, INSIDE.y + a.y, INSIDE.z)
    g.scale.setScalar(a.s * (0.75 + 0.25 * w))
    g.rotation.y = scrollState.pointer.x * 0.35
    g.rotation.x = -scrollState.pointer.y * 0.2

    // nucleus
    nucleus.current.rotation.y = t * 0.35
    nucleus.current.rotation.x = t * 0.21
    const flash = Math.sin(leave * Math.PI)
    nucleus.current.scale.setScalar((1 + Math.sin(t * 2.2) * 0.03) * (1 + flash * 0.35) * (0.6 + 0.4 * enter))
    goldMat.emissiveIntensity = 0.75 + flash * 3
    coreTag.current.position.set(0, -0.62, 0)
    ;(coreTag.current.material as THREE.SpriteMaterial).opacity = enter * (1 - leave)

    let activePos: THREE.Vector3 | null = null
    for (let i = 0; i < n; i++) {
      const e = electrons.current[i]
      const tag = tags.current[i]
      const ring = rings.current[i]
      if (!e || !tag || !ring) continue
      const o = orbits[i]
      const ang = o.offset + t * o.speed
      tmp.set(Math.cos(ang) * o.radius * spread, 0, Math.sin(ang) * o.radius * spread).applyEuler(o.euler)
      e.position.copy(tmp)
      const isActive = i === active
      const big = isActive || i === hovered.current
      grow.current[i] = damp(grow.current[i] ?? 0, big ? 1 : 0, 6, dt)
      const gr = grow.current[i]
      e.scale.setScalar(0.085 * (1 + gr * 0.9) * (0.4 + 0.6 * enter))
      tag.position.copy(tmp).add(dir.set(0.0, 0.2 + gr * 0.08, 0))
      tag.scale.set(0.62 * (1 + gr * 0.5), 0.21 * (1 + gr * 0.5), 1)
      ;(tag.material as THREE.SpriteMaterial).opacity = (0.5 + gr * 0.5) * enter * (1 - leave)
      ring.scale.setScalar(spread)
      ;(ring.material as THREE.MeshBasicMaterial).opacity = (0.12 + gr * 0.4) * enter * (1 - leave)
      if (isActive) activePos = tmp.clone()
    }

    // beam from the nucleus to the active orb
    const b = beam.current
    b.visible = !!activePos && enter > 0.5 && leave < 0.5
    if (activePos) {
      const len = activePos.length()
      dir.copy(activePos).normalize()
      b.position.copy(activePos).multiplyScalar(0.5)
      b.quaternion.setFromUnitVectors(UP, dir)
      b.scale.set(1, len, 1)
      ;(b.material as THREE.MeshBasicMaterial).opacity = 0.35 + Math.sin(t * 6) * 0.1
    }
  })

  return (
    <group ref={group} visible={false}>
      <group ref={nucleus}>
        {nucleusParts.map((p, i) => (
          <mesh key={i} position={p.pos} geometry={partGeo} material={p.gold ? goldMat : creamMat} />
        ))}
      </group>
      <sprite ref={coreTag} scale={[1.05, 0.35, 1]}>
        <spriteMaterial map={tagTexture(core, '#f2b632')} transparent depthWrite={false} toneMapped={false} />
      </sprite>
      <sprite scale={[2.2, 2.2, 1]}>
        <spriteMaterial map={glowTexture()} color="#f2b632" transparent opacity={0.35} depthWrite={false} blending={THREE.AdditiveBlending} />
      </sprite>

      <mesh ref={beam} visible={false}>
        <cylinderGeometry args={[0.008, 0.008, 1, 8, 1, true]} />
        <meshBasicMaterial color="#ffd27a" transparent opacity={0.4} blending={THREE.AdditiveBlending} depthWrite={false} toneMapped={false} />
      </mesh>

      {orbs.map((orb, i) => (
        <group key={`${orb.label}-${i}`}>
          <group rotation={orbits[i].euler}>
            <mesh
              ref={(m) => {
                rings.current[i] = m
              }}
              rotation={[Math.PI / 2, 0, 0]}
            >
              <torusGeometry args={[orbits[i].radius, 0.005, 6, 128]} />
              <meshBasicMaterial color={orb.vitamin ? VITAMIN : MINERAL} transparent opacity={0.15} depthWrite={false} toneMapped={false} />
            </mesh>
          </group>
          <Trail width={0.9} length={5} color={orb.vitamin ? VITAMIN : MINERAL} attenuation={(x) => x * x} decay={1.2}>
            <mesh
              ref={(m) => {
                electrons.current[i] = m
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
              <sphereGeometry args={[1, 24, 16]} />
              <meshBasicMaterial color={new THREE.Color(orb.vitamin ? VITAMIN : MINERAL).multiplyScalar(2.2)} toneMapped={false} />
            </mesh>
          </Trail>
          <sprite
            ref={(s) => {
              tags.current[i] = s
            }}
          >
            <spriteMaterial map={tagTexture(orb.label, orb.vitamin ? VITAMIN : MINERAL)} transparent depthWrite={false} toneMapped={false} />
          </sprite>
        </group>
      ))}
    </group>
  )
}

let glow: THREE.CanvasTexture | null = null
function glowTexture() {
  if (glow) return glow
  const c = document.createElement('canvas')
  c.width = c.height = 128
  const ctx = c.getContext('2d')!
  const g = ctx.createRadialGradient(64, 64, 0, 64, 64, 64)
  g.addColorStop(0, 'rgba(255,255,255,1)')
  g.addColorStop(0.4, 'rgba(255,255,255,0.35)')
  g.addColorStop(1, 'rgba(255,255,255,0)')
  ctx.fillStyle = g
  ctx.fillRect(0, 0, 128, 128)
  glow = new THREE.CanvasTexture(c)
  return glow
}
