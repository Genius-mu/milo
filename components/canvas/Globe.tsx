'use client'

import { useMemo, useRef } from 'react'
import * as THREE from 'three'
import { useFrame } from '@react-three/fiber'
import { COUNTRIES } from '@/content/countries'
import { scrollState, scrollToStep } from '@/lib/scrollState'
import { PALETTE } from '@/lib/textures'
import { damp, fade, getAnchor, vis } from './helpers'

const R = 1.35
const deg = THREE.MathUtils.degToRad

function latLon(lat: number, lon: number, r: number) {
  const phi = deg(lat)
  const lam = deg(lon)
  return new THREE.Vector3(Math.cos(phi) * Math.cos(lam) * r, Math.sin(phi) * r, -Math.cos(phi) * Math.sin(lam) * r)
}

/** Scene 8: a stylised MILO-green globe that turns to each country. */
export default function Globe() {
  const group = useRef<THREE.Group>(null!)
  const earth = useRef<THREE.Group>(null!)
  const pins = useRef<(THREE.Group | null)[]>([])
  const pulse = useRef<THREE.Mesh>(null!)
  const rot = useRef({ x: 0, y: 0 })
  const hover = useRef(-1)

  const points = useMemo(() => COUNTRIES.map((c) => ({ ...c, pos: latLon(c.lat, c.lon, R) })), [])
  const quat = useMemo(() => new THREE.Quaternion(), [])
  const up = useMemo(() => new THREE.Vector3(0, 1, 0), [])
  const ringGeo = useMemo(() => new THREE.RingGeometry(0.8, 1, 48).rotateX(-Math.PI / 2), [])

  // A dotted "land" texture-free look: scatter dots on the sphere.
  const dots = useMemo(() => {
    const n = 1400
    const pos = new Float32Array(n * 3)
    for (let i = 0; i < n; i++) {
      const y = 1 - (i / (n - 1)) * 2
      const r = Math.sqrt(1 - y * y)
      const th = i * 2.39996
      pos.set([Math.cos(th) * r * R * 1.005, y * R * 1.005, Math.sin(th) * r * R * 1.005], i * 3)
    }
    const geo = new THREE.BufferGeometry()
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3))
    return geo
  }, [])

  useFrame((state, dt) => {
    const w = vis('world')
    const g = group.current
    g.visible = w > 0.01
    if (!g.visible) return
    fade(g, w)
    const a = getAnchor(state)
    const t = state.clock.elapsedTime
    const sel = Math.min(COUNTRIES.length - 1, scrollState.sections.world.step)
    const c = COUNTRIES[sel]

    g.position.set(a.x, a.y + (1 - w) * -0.7, 0)
    g.scale.setScalar(a.s * (0.75 + 0.25 * w))

    // Turn the globe so the selected country faces the camera.
    const yaw = -Math.PI / 2 - deg(c.lon)
    const pitch = deg(c.lat)
    // pick the shortest way round
    let dy = yaw - rot.current.y
    dy = Math.atan2(Math.sin(dy), Math.cos(dy))
    rot.current.y = damp(rot.current.y, rot.current.y + dy, 3, dt)
    rot.current.x = damp(rot.current.x, pitch * 0.85, 3, dt)
    earth.current.rotation.set(rot.current.x, rot.current.y, 0, 'XYZ')
    group.current.rotation.y = scrollState.pointer.x * 0.15

    pins.current.forEach((p, i) => {
      if (!p) return
      const on = i === sel || i === hover.current
      p.scale.setScalar(damp(p.scale.x, on ? 1.6 : 1, 8, dt))
    })
    const sp = points[sel].pos
    pulse.current.position.copy(sp).multiplyScalar(1.01)
    quat.setFromUnitVectors(up, sp.clone().normalize())
    pulse.current.quaternion.copy(quat)
    const k = (t * 0.8) % 1
    pulse.current.scale.setScalar(0.1 + k * 0.35)
    ;(pulse.current.material as THREE.MeshBasicMaterial).userData.opacity = (1 - k) * 0.7
  })

  return (
    <group ref={group}>
      {/* atmosphere */}
      <mesh scale={1.18}>
        <sphereGeometry args={[R, 48, 48]} />
        <meshBasicMaterial color="#3ddc84" transparent opacity={0.08} side={THREE.BackSide} depthWrite={false} blending={THREE.AdditiveBlending} />
      </mesh>
      <group ref={earth}>
        {/* The earth blocks the pointer, so pins on the far side can't be hovered or clicked through it. */}
        <mesh onPointerOver={(e) => e.stopPropagation()} onClick={(e) => e.stopPropagation()}>
          <icosahedronGeometry args={[R, 5]} />
          <meshStandardMaterial color={PALETTE.green} roughness={0.55} metalness={0.15} flatShading />
        </mesh>
        <points geometry={dots}>
          <pointsMaterial color={PALETTE.malt} size={0.018} sizeAttenuation transparent opacity={0.55} />
        </points>
        <mesh rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[R * 1.002, 0.004, 6, 128]} />
          <meshBasicMaterial color="#ffffff" transparent opacity={0.25} />
        </mesh>
        {points.map((p, i) => {
          const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), p.pos.clone().normalize())
          return (
            <group
              key={p.id}
              position={p.pos}
              quaternion={q}
              ref={(el) => {
                pins.current[i] = el
              }}
              onClick={(e) => {
                e.stopPropagation()
                scrollToStep('world', i, COUNTRIES.length)
              }}
              onPointerOver={(e) => {
                e.stopPropagation()
                hover.current = i
                document.body.style.cursor = 'pointer'
              }}
              onPointerOut={() => {
                hover.current = -1
                document.body.style.cursor = ''
              }}
            >
              <mesh position={[0, 0.09, 0]}>
                <cylinderGeometry args={[0.012, 0.012, 0.18, 6]} />
                <meshStandardMaterial color="#ffffff" />
              </mesh>
              <mesh position={[0, 0.2, 0]}>
                <sphereGeometry args={[0.055, 16, 16]} />
                <meshStandardMaterial color={PALETTE.malt} emissive="#e08a00" emissiveIntensity={0.5} />
              </mesh>
              {/* bigger invisible hit area for fingers (drawn with no colour or depth, so hidden objects stay unclickable) */}
              <mesh position={[0, 0.15, 0]}>
                <sphereGeometry args={[0.16, 8, 8]} />
                <meshBasicMaterial colorWrite={false} depthWrite={false} />
              </mesh>
            </group>
          )
        })}
        <mesh ref={pulse} geometry={ringGeo}>
          <meshBasicMaterial color={PALETTE.malt} transparent opacity={0.6} side={THREE.DoubleSide} depthWrite={false} />
        </mesh>
      </group>
    </group>
  )
}
