'use client'

import { useMemo, useRef } from 'react'
import * as THREE from 'three'
import { useFrame, type ThreeEvent } from '@react-three/fiber'
import { cloudGeometry, driftMaterial, pointScale, SHAPE } from '@/lib/particles'
import { scrollState, smooth } from '@/lib/scrollState'
import { ballTexture, PALETTE } from '@/lib/textures'
import { fade, getAnchor, vis } from './helpers'

// Court layout (local units, before the anchor scale)
const RIM = new THREE.Vector3(0.75, 0.95, -0.4)
const RIM_R = 0.34
const START = new THREE.Vector3(-1.35, -0.55, 0.9)
const FLOOR_Y = -1.15
const BALL_R = 0.17

function courtTexture() {
  const c = document.createElement('canvas')
  c.width = 1024
  c.height = 1024
  const ctx = c.getContext('2d')!
  const g = ctx.createLinearGradient(0, 0, 0, 1024)
  g.addColorStop(0, '#0b7a3d')
  g.addColorStop(1, '#075a2c')
  ctx.fillStyle = g
  ctx.fillRect(0, 0, 1024, 1024)
  // boards
  ctx.globalAlpha = 0.06
  for (let x = 0; x < 1024; x += 32) {
    ctx.fillStyle = x % 64 ? '#000' : '#fff'
    ctx.fillRect(x, 0, 16, 1024)
  }
  ctx.globalAlpha = 1
  ctx.strokeStyle = 'rgba(255,255,255,0.85)'
  ctx.lineWidth = 10
  // key, free-throw circle and three-point arc, hoop at the top centre
  ctx.fillStyle = 'rgba(242,182,50,0.85)'
  ctx.fillRect(352, 0, 320, 420)
  ctx.strokeRect(352, 0, 320, 420)
  ctx.beginPath()
  ctx.arc(512, 420, 160, 0, Math.PI)
  ctx.stroke()
  ctx.beginPath()
  ctx.arc(512, 60, 460, 0.12, Math.PI - 0.12)
  ctx.stroke()
  ctx.strokeRect(10, 0, 1004, 1014)
  const tex = new THREE.CanvasTexture(c)
  tex.colorSpace = THREE.SRGBColorSpace
  tex.anisotropy = 8
  return tex
}

/** A net: a tapered open cylinder drawn as a diamond mesh. */
function netGeometry() {
  const rows = 6
  const cols = 14
  const pos: number[] = []
  for (let r = 0; r < rows; r++) {
    const y0 = -r * 0.07
    const y1 = -(r + 1) * 0.07
    const r0 = RIM_R * (1 - r * 0.07)
    const r1 = RIM_R * (1 - (r + 1) * 0.07)
    for (let c = 0; c < cols; c++) {
      const a0 = (c / cols) * Math.PI * 2 + (r % 2) * (Math.PI / cols)
      const a1 = a0 + Math.PI / cols
      const a2 = a0 - Math.PI / cols
      pos.push(Math.cos(a0) * r0, y0, Math.sin(a0) * r0, Math.cos(a1) * r1, y1, Math.sin(a1) * r1)
      pos.push(Math.cos(a0) * r0, y0, Math.sin(a0) * r0, Math.cos(a2) * r1, y1, Math.sin(a2) * r1)
    }
  }
  const g = new THREE.BufferGeometry()
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3))
  return g
}

/** Where the ball is at shot progress s (0 = in hand, 1 = through the net and bouncing). */
function ballAt(s: number, out: THREE.Vector3) {
  if (s <= 0.6) {
    // the arc to the rim
    const k = s / 0.6
    out.lerpVectors(START, RIM, k)
    out.y += Math.sin(k * Math.PI) * 1.35
  } else if (s <= 0.72) {
    // through the net
    const k = (s - 0.6) / 0.12
    out.copy(RIM)
    out.y -= k * 0.55
  } else {
    // drop and bounce, rolling forward a little
    const k = (s - 0.72) / 0.28
    const drop = RIM.y - 0.55 - BALL_R - FLOOR_Y
    const bounce = Math.abs(Math.cos(k * Math.PI * 2.5)) * Math.exp(-k * 2.2)
    out.set(RIM.x + k * 0.5, FLOOR_Y + BALL_R + bounce * drop * (k < 0.2 ? 1 : 0.6), RIM.z + k * 0.6)
  }
  return out
}

/**
 * Scene 9: Champions. A half court with a hoop; scrolling shoots the ball through
 * the net (the net ripples, sparks burst from the rim). Tap the ball to shoot again;
 * the copy counts your swishes.
 */
export default function Hoop() {
  const group = useRef<THREE.Group>(null!)
  const ball = useRef<THREE.Mesh>(null!)
  const shadow = useRef<THREE.Mesh>(null!)
  const net = useRef<THREE.LineSegments>(null!)
  const sparks = useRef<THREE.Points>(null!)
  const replay = useRef({ start: -1, swished: false, scrollSwished: false })
  const tmp = useMemo(() => new THREE.Vector3(), [])

  const tex = useMemo(() => ballTexture(), [])
  const court = useMemo(() => courtTexture(), [])
  const netGeo = useMemo(() => netGeometry(), [])
  const burst = useMemo(
    () => ({
      geo: cloudGeometry(scrollState.lowPower ? 60 : 140, [0.05, 0.05, 0.05], 21, [0.6, 1.4]),
      mat: driftMaterial({ color: '#ffd27a', size: 0.06, shape: SHAPE.droplet, box: [3, 3, 3], wander: 0, additive: true, bright: 2 }),
    }),
    [],
  )
  // each spark flies out in its own direction (stored in the spare seed slot)
  const dirs = useMemo(() => {
    const n = burst.geo.getAttribute('position').count
    return Array.from({ length: n }, (_, i) => new THREE.Vector3(Math.sin(i * 2.4) * Math.cos(i * 1.3), 0.6 + ((i * 7) % 10) / 10, Math.cos(i * 2.4) * Math.cos(i * 1.3)).normalize())
  }, [burst])

  const shoot = (e: ThreeEvent<MouseEvent>) => {
    e.stopPropagation()
    if (replay.current.start < 0) replay.current = { ...replay.current, start: performance.now() / 1000, swished: false }
  }

  useFrame((state) => {
    const w = vis('champions')
    const g = group.current
    g.visible = w > 0.01
    if (!g.visible) return
    fade(g, w)
    const a = getAnchor(state)
    const now = performance.now() / 1000
    const pin = scrollState.sections.champions.pin

    g.position.set(a.x - (a.mobile ? 0.1 : 0.55) * a.s, a.y - 0.05 * a.s + (1 - w) * -0.6, 0)
    g.scale.setScalar(a.s * (a.mobile ? 0.8 : 0.95))
    g.rotation.y = -0.2 + scrollState.pointer.x * 0.12

    // Shot progress: scroll drives it; a tap plays a 1.8 s shot on top.
    let s = smooth((pin - 0.12) / 0.5)
    const r = replay.current
    if (r.start >= 0) {
      const k = (now - r.start) / 1.8
      s = Math.min(1, k)
      if (k > 0.62 && !r.swished) {
        r.swished = true
        window.dispatchEvent(new Event('milo:swish'))
      }
      if (k >= 1.15) r.start = -1
    } else if (s > 0.62 && !r.scrollSwished) {
      r.scrollSwished = true
      window.dispatchEvent(new Event('milo:swish'))
    } else if (s < 0.3) {
      r.scrollSwished = false
    }

    ballAt(s, tmp)
    ball.current.position.copy(tmp)
    ball.current.rotation.z = -s * 14
    ball.current.rotation.x = s * 4
    shadow.current.position.set(tmp.x, FLOOR_Y + 0.005, tmp.z)
    const height = tmp.y - FLOOR_Y
    shadow.current.scale.setScalar(Math.max(0.3, 1.1 - height * 0.3))
    ;(shadow.current.material as THREE.MeshBasicMaterial).userData.opacity = Math.max(0.05, 0.35 - height * 0.12)

    // Net ripple as the ball goes through.
    const thru = Math.max(0, 1 - Math.abs(s - 0.66) / 0.08)
    net.current.scale.set(1 - thru * 0.12, 1 + thru * 0.45, 1 - thru * 0.12)

    // Sparks burst out of the rim right after the swish.
    const b = Math.max(0, Math.min(1, (s - 0.62) / 0.3))
    const posAttr = burst.geo.getAttribute('position') as THREE.BufferAttribute
    for (let i = 0; i < posAttr.count; i++) {
      const d = dirs[i]
      const dist = b * (0.6 + ((i * 13) % 10) / 12)
      posAttr.setXYZ(i, RIM.x + d.x * dist, RIM.y + d.y * dist - b * b * 0.8, RIM.z + d.z * dist)
    }
    posAttr.needsUpdate = true
    burst.mat.uniforms.uScale.value = pointScale(state.size, state.viewport.dpr) * g.scale.x
    burst.mat.uniforms.uOpacity.value = b > 0 && b < 1 ? Math.sin(b * Math.PI) * w : 0
  })

  return (
    <group ref={group}>
      {/* court */}
      <mesh position={[RIM.x, FLOOR_Y, RIM.z + 1.1]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[3.6, 3.6]} />
        <meshStandardMaterial map={court} roughness={0.55} metalness={0.05} />
      </mesh>
      {/* pole, arm, backboard */}
      <mesh position={[RIM.x, (FLOOR_Y + RIM.y + 0.45) / 2, RIM.z - 0.75]}>
        <cylinderGeometry args={[0.05, 0.06, RIM.y + 0.45 - FLOOR_Y, 16]} />
        <meshStandardMaterial color="#1d2a24" metalness={0.6} roughness={0.4} />
      </mesh>
      <mesh position={[RIM.x, RIM.y + 0.25, RIM.z - 0.55]}>
        <boxGeometry args={[0.08, 0.08, 0.4]} />
        <meshStandardMaterial color="#1d2a24" metalness={0.6} roughness={0.4} />
      </mesh>
      <mesh position={[RIM.x, RIM.y + 0.3, RIM.z - RIM_R - 0.05]}>
        <boxGeometry args={[1.25, 0.8, 0.04]} />
        <meshPhysicalMaterial color="#ffffff" transparent opacity={0.55} roughness={0.1} clearcoat={1} />
      </mesh>
      <mesh position={[RIM.x, RIM.y + 0.2, RIM.z - RIM_R - 0.025]}>
        <planeGeometry args={[0.45, 0.32]} />
        <meshBasicMaterial color={PALETTE.green} wireframe />
      </mesh>
      {/* rim and net */}
      <mesh position={RIM} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[RIM_R, 0.022, 12, 48]} />
        <meshStandardMaterial color="#e8641f" metalness={0.5} roughness={0.35} emissive="#7a2a05" emissiveIntensity={0.3} />
      </mesh>
      <lineSegments ref={net} position={RIM} geometry={netGeo}>
        <lineBasicMaterial color="#ffffff" transparent opacity={0.85} />
      </lineSegments>
      {/* ball */}
      <mesh ref={ball} onClick={shoot} onPointerOver={() => (document.body.style.cursor = 'pointer')} onPointerOut={() => (document.body.style.cursor = '')}>
        <sphereGeometry args={[BALL_R, 48, 48]} />
        <meshStandardMaterial map={tex} roughness={0.7} />
      </mesh>
      <mesh ref={shadow} rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[BALL_R * 1.1, 32]} />
        <meshBasicMaterial color="#000000" transparent opacity={0.3} depthWrite={false} />
      </mesh>
      <points ref={sparks} geometry={burst.geo} material={burst.mat} frustumCulled={false} />
    </group>
  )
}
