'use client'

import { useMemo, useRef } from 'react'
import * as THREE from 'three'
import { useFrame, type ThreeEvent } from '@react-three/fiber'
import { TIN_SCENES, scrollState, smooth, type SectionId } from '@/lib/scrollState'
import { tinLabel, PALETTE } from '@/lib/textures'
import { damp, fade, getAnchor, lerp, qualityTinX, tinMouth } from './helpers'

const R = 0.62
const H = 1.6

type Pose = { x: number; y: number; z: number; rx: number; ry: number; rz: number; s: number; explode: number; vintage: number }

const ZERO: Pose = { x: 0, y: 0, z: 0, rx: 0, ry: 0, rz: 0, s: 0, explode: 0, vintage: 0 }

/** The tin's target pose in each scene it appears in. */
function poseFor(id: SectionId, t: number, mobile: boolean): Pose | null {
  const s = scrollState.sections[id]
  switch (id) {
    case 'hero':
      return { ...ZERO, rx: 0.12, rz: -0.1, s: 1.2 }
    case 'pour': {
      const tilt = smooth((s.pin - 0.05) / 0.25)
      return { ...ZERO, x: 0.35, y: lerp(0.2, 1.25, tilt), rz: lerp(-0.1, 2.25, tilt), rx: 0.1, s: 0.78 }
    }
    case 'inside':
      return { ...ZERO, rx: 0.18, s: 1.05, explode: smooth((s.pin - 0.08) / 0.45) }
    case 'quality':
      return { ...ZERO, x: qualityTinX(s.pin), y: -0.05, rz: Math.sin(t * 2) * 0.04, s: 0.62 }
    case 'since':
      return { ...ZERO, y: mobile ? 0.85 : 0, rx: 0.1, rz: 0.08, s: mobile ? 0.62 : 1.1, vintage: 1 - smooth((s.pin - 0.1) / 0.7) }
    case 'footer':
      return { ...ZERO, y: mobile ? 0.55 : 0.15, rx: 0.1, s: mobile ? 0.8 : 0.95 }
    default:
      return null
  }
}

export default function Tin() {
  const root = useRef<THREE.Group>(null!)
  const spinner = useRef<THREE.Group>(null!)
  const shellA = useRef<THREE.Group>(null!)
  const shellB = useRef<THREE.Group>(null!)
  const lid = useRef<THREE.Group>(null!)
  const base = useRef<THREE.Mesh>(null!)
  const layers = useRef<THREE.Group>(null!)
  const mouth = useRef<THREE.Object3D>(null!)
  const vintageMats = useRef<THREE.MeshStandardMaterial[]>([])

  const cur = useRef<Pose>({ ...ZERO })
  const spin = useRef({ angle: 0, vel: 0.35, dragging: false, lastX: 0 })

  const { modernTex, vintageTex, halfGeo, metal, inner, layerMats } = useMemo(() => {
    const halfGeo = new THREE.CylinderGeometry(R, R, H, 48, 1, true, 0, Math.PI)
    return {
      modernTex: tinLabel('modern'),
      vintageTex: tinLabel('vintage'),
      halfGeo,
      metal: new THREE.MeshStandardMaterial({ color: '#d9dde0', metalness: 1, roughness: 0.28 }),
      inner: new THREE.MeshStandardMaterial({ color: '#bfc4c8', metalness: 0.9, roughness: 0.4, side: THREE.BackSide }),
      layerMats: [
        new THREE.MeshStandardMaterial({ color: PALETTE.malt, roughness: 0.75 }),
        new THREE.MeshStandardMaterial({ color: PALETTE.milk, roughness: 0.6 }),
        new THREE.MeshStandardMaterial({ color: '#5b351f', roughness: 0.8 }),
      ],
    }
  }, [])

  const onDown = (e: ThreeEvent<PointerEvent>) => {
    if (e.pointerType !== 'mouse' || scrollState.sections.hero.w < 0.5) return
    e.stopPropagation()
    spin.current.dragging = true
    spin.current.lastX = e.clientX
    document.body.style.cursor = 'grabbing'
    const up = () => {
      spin.current.dragging = false
      document.body.style.cursor = ''
      window.removeEventListener('pointerup', up)
      window.removeEventListener('pointermove', move)
    }
    const move = (ev: PointerEvent) => {
      const dx = ev.clientX - spin.current.lastX
      spin.current.lastX = ev.clientX
      spin.current.angle += dx * 0.012
      spin.current.vel = dx * 0.6
    }
    window.addEventListener('pointerup', up)
    window.addEventListener('pointermove', move)
  }

  useFrame((state, dt) => {
    const t = state.clock.elapsedTime
    const a = getAnchor(state)

    // Blend the poses of every scene the tin is in, weighted by visibility.
    // `presence` fades the tin out before another scene's object (or video) fades in.
    let total = 0
    let presence = 0
    const target: Pose = { ...ZERO }
    for (const id of TIN_SCENES) {
      if (scrollState.videoOverride[id]) continue
      const st = scrollState.sections[id]
      const w = smooth(st.w)
      if (w < 0.001) continue
      presence = Math.max(presence, st.v)
      const p = poseFor(id, t, a.mobile)
      if (!p) continue
      total += w
      ;(Object.keys(target) as (keyof Pose)[]).forEach((k) => (target[k] += p[k] * w))
    }
    const c = cur.current
    if (total > 0.001) {
      ;(Object.keys(target) as (keyof Pose)[]).forEach((k) => {
        if (k !== 's') target[k] /= total
      })
      target.s = (target.s / total) * Math.min(1, total) * (0.8 + 0.2 * smooth(presence))
    } else {
      Object.assign(target, { ...c, s: 0 })
    }

    const k = 6
    ;(Object.keys(target) as (keyof Pose)[]).forEach((key) => (c[key] = damp(c[key], target[key], key === 'explode' ? 5 : k, dt)))

    const alpha = total > 0.001 ? smooth(presence) : 0
    const g = root.current
    g.visible = c.s > 0.01 && alpha > 0.01
    if (!g.visible) return
    fade(g, alpha)
    g.position.set(a.x + c.x * a.s, a.y + c.y * a.s, c.z)
    g.scale.setScalar(c.s * a.s)
    g.rotation.set(c.rx - scrollState.pointer.y * 0.08, scrollState.pointer.x * 0.25, c.rz)

    // Idle spin + drag (hero), slow showcase spin elsewhere.
    const sp = spin.current
    const e = c.explode
    if (e > 0.03) {
      // Settle the spin so the halves split left/right, facing the camera.
      const settled = Math.round(sp.angle / (Math.PI * 2)) * Math.PI * 2
      sp.angle = damp(sp.angle, settled, 4, dt)
      sp.vel = 0
    } else if (!sp.dragging) {
      sp.vel = damp(sp.vel, scrollState.reducedMotion ? 0 : 0.35, 2, dt)
      sp.angle += sp.vel * dt
    }
    spinner.current.rotation.y = sp.angle

    // Exploded view: the two half-shells slide apart and turn their labels to the camera.
    shellA.current.position.x = e * 1.05
    shellB.current.position.x = -e * 1.05
    shellA.current.rotation.y = -e * 0.9
    shellB.current.rotation.y = Math.PI + e * 0.9
    lid.current.position.y = H / 2 + e * 1.15
    lid.current.rotation.z = e * 0.35
    base.current.position.y = -H / 2 - e * 0.55
    layers.current.visible = e > 0.02
    layers.current.children.forEach((child, i) => {
      child.position.y = (1 - i) * 0.62 * e
      child.scale.setScalar(Math.max(0.001, e))
      child.rotation.y = t * 0.4 * (i % 2 ? 1 : -1)
    })

    vintageMats.current.forEach((m) => {
      m.userData.opacity = c.vintage
      m.visible = c.vintage > 0.01
    })

    mouth.current.getWorldPosition(tinMouth)
  })

  const shell = (side: 'a' | 'b') => (
    <group ref={side === 'a' ? shellA : shellB} rotation={[0, side === 'a' ? 0 : Math.PI, 0]}>
      <mesh geometry={halfGeo}>
        <meshStandardMaterial map={modernTex} roughness={0.35} metalness={0.15} />
      </mesh>
      <mesh geometry={halfGeo} scale={1.002}>
        <meshStandardMaterial
          ref={(m) => {
            if (m && !vintageMats.current.includes(m)) vintageMats.current.push(m)
          }}
          map={vintageTex}
          roughness={0.5}
          transparent
          opacity={0}
        />
      </mesh>
      <mesh geometry={halfGeo} material={inner} scale={0.995} />
      {/* rolled rims */}
      <mesh position={[0, H / 2 - 0.02, 0]} rotation={[Math.PI / 2, 0, 0]} material={metal}>
        <torusGeometry args={[R, 0.03, 10, 48, Math.PI]} />
      </mesh>
      <mesh position={[0, -H / 2 + 0.02, 0]} rotation={[Math.PI / 2, 0, 0]} material={metal}>
        <torusGeometry args={[R, 0.03, 10, 48, Math.PI]} />
      </mesh>
    </group>
  )

  return (
    <group ref={root} onPointerDown={onDown}>
      <group ref={spinner}>
        {shell('a')}
        {shell('b')}
        <group ref={lid}>
          <mesh material={metal} position={[0, 0.05, 0]}>
            <cylinderGeometry args={[R * 1.04, R * 1.04, 0.12, 48]} />
          </mesh>
          <mesh position={[0, 0.115, 0]}>
            <cylinderGeometry args={[R * 0.8, R * 0.8, 0.01, 48]} />
            <meshStandardMaterial color={PALETTE.green} metalness={0.4} roughness={0.3} />
          </mesh>
          <object3D ref={mouth} position={[0, 0.1, 0]} />
        </group>
        <mesh ref={base} material={metal}>
          <cylinderGeometry args={[R * 1.01, R * 1.01, 0.06, 48]} />
        </mesh>
        <group ref={layers}>
          {layerMats.map((m, i) => (
            <mesh key={i} material={m}>
              <cylinderGeometry args={[R * 0.9, R * 0.9, 0.36, 40]} />
            </mesh>
          ))}
        </group>
      </group>
    </group>
  )
}
