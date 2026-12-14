'use client'

import { useMemo, useRef } from 'react'
import * as THREE from 'three'
import { useFrame, type ThreeEvent } from '@react-three/fiber'
import { TIN_SCENES, scrollState, smooth, type SectionId } from '@/lib/scrollState'
import { brushedMetal, tinFullLabel, PALETTE } from '@/lib/textures'
import { damp, fade, getAnchor, lerp, qualityTinX, tinMouth } from './helpers'

const R = 0.62
const H = 1.6
const LABEL_H = 1.24

type Pose = { x: number; y: number; z: number; rx: number; ry: number; rz: number; s: number; vintage: number }

const ZERO: Pose = { x: 0, y: 0, z: 0, rx: 0, ry: 0, rz: 0, s: 0, vintage: 0 }

/** The tin's target pose in each scene it appears in. */
function poseFor(id: SectionId, t: number, mobile: boolean): Pose | null {
  const s = scrollState.sections[id]
  switch (id) {
    case 'hero':
      return { ...ZERO, rx: 0.12, rz: -0.1, s: 1.2 }
    case 'pour': {
      // With a Flow clip the real footage pours; otherwise the 3D tin pours, then lifts away for the stir.
      if (scrollState.videoFound.pour) return null
      const tilt = smooth((s.pin - 0.05) / 0.2)
      const away = smooth((s.pin - 0.4) / 0.1)
      return { ...ZERO, x: 0.35, y: lerp(0.2, 1.25, tilt) + away * 1.5, rz: lerp(-0.1, 2.25, tilt), rx: 0.1, s: 0.78 * (1 - away) }
    }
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

/** A real can silhouette: rolled beads near the top and bottom, a waist where the label sits. */
function bodyProfile() {
  const pts: [number, number][] = [
    [R * 0.97, -H / 2],
    [R * 1.0, -H / 2 + 0.03],
    [R * 1.02, -H / 2 + 0.07],
    [R * 1.0, -H / 2 + 0.1],
    [R * 0.985, -H / 2 + 0.13],
    [R * 1.0, -H / 2 + 0.16],
    [R * 1.0, H / 2 - 0.16],
    [R * 0.985, H / 2 - 0.13],
    [R * 1.0, H / 2 - 0.1],
    [R * 1.02, H / 2 - 0.07],
    [R * 1.0, H / 2 - 0.03],
    [R * 0.97, H / 2],
  ]
  return new THREE.LatheGeometry(
    pts.map(([x, y]) => new THREE.Vector2(x, y)),
    96,
  )
}

export default function Tin() {
  const root = useRef<THREE.Group>(null!)
  const spinner = useRef<THREE.Group>(null!)
  const mouth = useRef<THREE.Object3D>(null!)
  const vintageMat = useRef<THREE.MeshPhysicalMaterial>(null!)

  const cur = useRef<Pose>({ ...ZERO })
  // starts with the wordmark facing the camera (the label's front sits a quarter turn round)
  const spin = useRef({ angle: -Math.PI / 2, vel: 0.35, dragging: false, lastX: 0 })

  const { modernTex, vintageTex, body, metal, lidMetal } = useMemo(() => {
    const brushed = brushedMetal()
    return {
      modernTex: tinFullLabel('modern'),
      vintageTex: tinFullLabel('vintage'),
      body: bodyProfile(),
      metal: new THREE.MeshStandardMaterial({ color: '#dfe3e6', metalness: 1, roughness: 0.26 }),
      lidMetal: new THREE.MeshStandardMaterial({ color: '#e8ebee', metalness: 1, roughness: 0.32, map: brushed, roughnessMap: brushed }),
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
      const p = poseFor(id, t, a.mobile)
      if (!p) continue
      presence = Math.max(presence, st.v)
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

    ;(Object.keys(target) as (keyof Pose)[]).forEach((key) => (c[key] = damp(c[key], target[key], 6, dt)))

    const alpha = total > 0.001 ? smooth(presence) : 0
    const g = root.current
    g.visible = c.s > 0.01 && alpha > 0.01
    if (!g.visible) return
    vintageMat.current.userData.opacity = c.vintage
    vintageMat.current.visible = c.vintage > 0.01
    fade(g, alpha)
    g.position.set(a.x + c.x * a.s, a.y + c.y * a.s, c.z)
    g.scale.setScalar(c.s * a.s)
    g.rotation.set(c.rx - scrollState.pointer.y * 0.08, scrollState.pointer.x * 0.25, c.rz)

    const sp = spin.current
    if (!sp.dragging) {
      sp.vel = damp(sp.vel, scrollState.reducedMotion ? 0 : 0.35, 2, dt)
      sp.angle += sp.vel * dt
    }
    spinner.current.rotation.y = sp.angle

    mouth.current.getWorldPosition(tinMouth)
  })

  return (
    <group ref={root} onPointerDown={onDown}>
      <group ref={spinner}>
        {/* metal can body with beads */}
        <mesh geometry={body} material={metal} />
        {/* printed label, with a lacquer sheen */}
        <mesh>
          <cylinderGeometry args={[R * 1.004, R * 1.004, LABEL_H, 96, 1, true]} />
          <meshPhysicalMaterial map={modernTex} roughness={0.42} metalness={0.25} clearcoat={1} clearcoatRoughness={0.12} />
        </mesh>
        <mesh>
          <cylinderGeometry args={[R * 1.008, R * 1.008, LABEL_H, 96, 1, true]} />
          <meshPhysicalMaterial ref={vintageMat} map={vintageTex} roughness={0.6} clearcoat={0.4} transparent opacity={0} />
        </mesh>
        {/* rolled top and bottom rims */}
        <mesh position={[0, H / 2, 0]} rotation={[Math.PI / 2, 0, 0]} material={metal}>
          <torusGeometry args={[R * 0.97, 0.03, 14, 96]} />
        </mesh>
        <mesh position={[0, -H / 2, 0]} rotation={[Math.PI / 2, 0, 0]} material={metal}>
          <torusGeometry args={[R * 0.97, 0.03, 14, 96]} />
        </mesh>
        <mesh position={[0, -H / 2 + 0.01, 0]} rotation={[Math.PI / 2, 0, 0]} material={lidMetal}>
          <circleGeometry args={[R * 0.96, 64]} />
        </mesh>
        {/* lid: brushed disc, raised centre, and a lip to prise it open */}
        <group position={[0, H / 2 + 0.03, 0]}>
          <mesh material={lidMetal}>
            <cylinderGeometry args={[R * 1.035, R * 1.035, 0.09, 96]} />
          </mesh>
          <mesh position={[0, 0.05, 0]} material={lidMetal}>
            <cylinderGeometry args={[R * 0.82, R * 0.9, 0.025, 96]} />
          </mesh>
          <mesh position={[0, -0.03, 0]} rotation={[Math.PI / 2, 0, 0]} material={metal}>
            <torusGeometry args={[R * 1.04, 0.022, 10, 96]} />
          </mesh>
          <mesh position={[0, 0.066, 0]}>
            <cylinderGeometry args={[R * 0.5, R * 0.5, 0.006, 64]} />
            <meshStandardMaterial color={PALETTE.green} metalness={0.5} roughness={0.3} />
          </mesh>
          <object3D ref={mouth} position={[0, 0.06, 0]} />
        </group>
      </group>
    </group>
  )
}
