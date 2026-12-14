'use client'

import { useMemo, useRef } from 'react'
import * as THREE from 'three'
import { useFrame } from '@react-three/fiber'
import { COUNTRIES } from '@/content/countries'
import { LAND_DOTS } from '@/content/landDots'
import { pointScale } from '@/lib/particles'
import { scrollState, scrollToStep } from '@/lib/scrollState'
import { PALETTE, tagTexture } from '@/lib/textures'
import { damp, fade, getAnchor, vis } from './helpers'

const R = 1.35
const deg = THREE.MathUtils.degToRad
const ORIGIN = COUNTRIES.findIndex((c) => c.id === 'au')

function latLon(lat: number, lon: number, r: number) {
  const phi = deg(lat)
  const lam = deg(lon)
  return new THREE.Vector3(Math.cos(phi) * Math.cos(lam) * r, Math.sin(phi) * r, -Math.cos(phi) * Math.sin(lam) * r)
}

/** Great-circle arc between two points on the globe, lifted off the surface in the middle. */
function arcCurve(a: THREE.Vector3, b: THREE.Vector3) {
  const ua = a.clone().normalize()
  const ub = b.clone().normalize()
  const angle = ua.angleTo(ub)
  const lift = 0.12 + angle * 0.22
  const pts: THREE.Vector3[] = []
  for (let i = 0; i <= 48; i++) {
    const t = i / 48
    const p = new THREE.Vector3().copy(ua).multiplyScalar(Math.sin((1 - t) * angle)).add(ub.clone().multiplyScalar(Math.sin(t * angle))).divideScalar(Math.sin(angle) || 1)
    pts.push(p.normalize().multiplyScalar(R * (1.005 + Math.sin(t * Math.PI) * lift)))
  }
  return new THREE.CatmullRomCurve3(pts)
}

const dotsVert = /* glsl */ `
uniform float uScale;
uniform vec3 uFocus;
uniform float uTime;
varying float vGlow;
void main() {
  vec4 mv = modelViewMatrix * vec4(position, 1.0);
  gl_Position = projectionMatrix * mv;
  float near = smoothstep(0.55, 0.0, distance(normalize(position), uFocus));
  vGlow = near;
  // dots on the far side fade out
  vec3 n = normalize((modelViewMatrix * vec4(position, 0.0)).xyz);
  vGlow += 0.0;
  gl_PointSize = (0.016 + near * 0.012) * uScale / -mv.z;
}
`
const dotsFrag = /* glsl */ `
uniform vec3 uColor;
uniform vec3 uHot;
uniform float uOpacity;
varying float vGlow;
void main() {
  float d = length(gl_PointCoord - 0.5);
  if (d > 0.5) discard;
  vec3 col = mix(uColor, uHot, vGlow) * (1.0 + vGlow * 1.5);
  gl_FragColor = vec4(col, smoothstep(0.5, 0.3, d) * uOpacity);
}
`

const atmoVert = /* glsl */ `
varying vec3 vN;
varying vec3 vV;
void main() {
  vec4 mv = modelViewMatrix * vec4(position, 1.0);
  vN = normalize(normalMatrix * normal);
  vV = normalize(-mv.xyz);
  gl_Position = projectionMatrix * mv;
}
`
const atmoFrag = /* glsl */ `
uniform float uOpacity;
varying vec3 vN;
varying vec3 vV;
void main() {
  float rim = pow(1.0 - abs(dot(vN, vV)), 4.0);
  vec3 col = mix(vec3(0.24, 0.86, 0.52), vec3(1.0, 0.78, 0.3), rim * 0.5);
  gl_FragColor = vec4(col, rim * 0.45 * uOpacity);
}
`

const arcVert = /* glsl */ `
varying float vU;
void main() { vU = uv.x; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }
`
const arcFrag = /* glsl */ `
uniform float uProgress;
uniform float uOpacity;
uniform vec3 uColor;
varying float vU;
void main() {
  if (vU > uProgress) discard;
  float head = smoothstep(uProgress - 0.12, uProgress, vU);
  vec3 col = uColor * (1.0 + head * 3.0);
  gl_FragColor = vec4(col, (0.45 + head * 0.55) * uOpacity);
}
`

/**
 * Scene 8: the globe. Gold dot continents on a deep green planet, an atmosphere,
 * a beacon on each country, and glowing arcs flying out from Sydney (1934) —
 * one more country with every step, earlier arcs staying lit behind it.
 */
export default function Globe() {
  const group = useRef<THREE.Group>(null!)
  const earth = useRef<THREE.Group>(null!)
  const beacons = useRef<(THREE.Group | null)[]>([])
  const pulse = useRef<THREE.Mesh>(null!)
  const rot = useRef({ x: 0, y: 0 })
  const hover = useRef(-1)
  const progress = useRef<number[]>(COUNTRIES.map(() => 0))

  const points = useMemo(() => COUNTRIES.map((c) => ({ ...c, pos: latLon(c.lat, c.lon, R) })), [])
  const quat = useMemo(() => new THREE.Quaternion(), [])
  const up = useMemo(() => new THREE.Vector3(0, 1, 0), [])
  const ringGeo = useMemo(() => new THREE.RingGeometry(0.8, 1, 48).rotateX(-Math.PI / 2), [])

  const dots = useMemo(() => {
    const n = LAND_DOTS.length / 2
    const pos = new Float32Array(n * 3)
    for (let i = 0; i < n; i++) {
      const v = latLon(LAND_DOTS[i * 2] / 10, LAND_DOTS[i * 2 + 1] / 10, R * 1.004)
      pos.set([v.x, v.y, v.z], i * 3)
    }
    const geo = new THREE.BufferGeometry()
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3))
    const mat = new THREE.ShaderMaterial({
      vertexShader: dotsVert,
      fragmentShader: dotsFrag,
      transparent: true,
      depthWrite: false,
      toneMapped: false,
      uniforms: {
        uScale: { value: 1000 },
        uFocus: { value: new THREE.Vector3(1, 0, 0) },
        uTime: { value: 0 },
        uColor: { value: new THREE.Color('#d9a43a') },
        uHot: { value: new THREE.Color('#ffd98a') },
        uOpacity: { value: 1 },
      },
    })
    return { geo, mat }
  }, [])

  const atmo = useMemo(
    () =>
      new THREE.ShaderMaterial({
        vertexShader: atmoVert,
        fragmentShader: atmoFrag,
        transparent: true,
        depthWrite: false,
        side: THREE.BackSide,
        blending: THREE.AdditiveBlending,
        toneMapped: false,
        uniforms: { uOpacity: { value: 1 } },
      }),
    [],
  )

  const arcs = useMemo(
    () =>
      points.map((p, i) => {
        if (i === ORIGIN) return null
        const curve = arcCurve(points[ORIGIN].pos, p.pos)
        const geo = new THREE.TubeGeometry(curve, 96, 0.007, 6, false)
        const mat = new THREE.ShaderMaterial({
          vertexShader: arcVert,
          fragmentShader: arcFrag,
          transparent: true,
          depthWrite: false,
          toneMapped: false,
          blending: THREE.AdditiveBlending,
          uniforms: { uProgress: { value: 0 }, uOpacity: { value: 1 }, uColor: { value: new THREE.Color(PALETTE.malt) } },
        })
        return { geo, mat }
      }),
    [points],
  )

  const originTag = useMemo(() => tagTexture('Sydney 1934', PALETTE.malt), [])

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

    // Turn the globe so the selected country faces the camera (shortest way round).
    const yaw = -Math.PI / 2 - deg(c.lon)
    const pitch = deg(c.lat)
    let dy = yaw - rot.current.y
    dy = Math.atan2(Math.sin(dy), Math.cos(dy))
    rot.current.y = damp(rot.current.y, rot.current.y + dy, 2.6, dt)
    rot.current.x = damp(rot.current.x, pitch * 0.8, 2.6, dt)
    earth.current.rotation.set(rot.current.x, rot.current.y, 0, 'XYZ')
    group.current.rotation.y = scrollState.pointer.x * 0.15

    dots.mat.uniforms.uScale.value = pointScale(state.size, state.viewport.dpr) * g.scale.x
    ;(dots.mat.uniforms.uFocus.value as THREE.Vector3).copy(points[sel].pos).normalize()
    dots.mat.uniforms.uOpacity.value = w
    atmo.uniforms.uOpacity.value = w

    // Arcs: every country up to the current step is reached; the current one is drawing.
    arcs.forEach((arc, i) => {
      if (!arc) return
      const target = i <= sel ? 1 : 0
      progress.current[i] = damp(progress.current[i], target, i === sel ? 1.6 : 4, dt)
      arc.mat.uniforms.uProgress.value = progress.current[i]
      arc.mat.uniforms.uOpacity.value = w * (i === sel ? 1 : 0.55)
    })

    beacons.current.forEach((b, i) => {
      if (!b) return
      const reached = i === ORIGIN || progress.current[i] > 0.95
      const on = i === sel || i === hover.current
      const target = (on ? 1.5 : 1) * (reached ? 1 : 0.55)
      b.scale.setScalar(damp(b.scale.x, target, 8, dt))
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
      <mesh scale={1.1} material={atmo}>
        <sphereGeometry args={[R, 64, 64]} />
      </mesh>
      <group ref={earth}>
        {/* The earth blocks the pointer, so pins on the far side can't be hovered or clicked through it. */}
        <mesh onPointerOver={(e) => e.stopPropagation()} onClick={(e) => e.stopPropagation()}>
          <sphereGeometry args={[R, 96, 96]} />
          <meshStandardMaterial color="#0a3f22" roughness={0.6} metalness={0.2} />
        </mesh>
        <points geometry={dots.geo} material={dots.mat} />
        {arcs.map((arc, i) => (arc ? <mesh key={i} geometry={arc.geo} material={arc.mat} /> : null))}

        {points.map((p, i) => {
          const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), p.pos.clone().normalize())
          return (
            <group
              key={p.id}
              position={p.pos}
              quaternion={q}
              ref={(el) => {
                beacons.current[i] = el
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
              {/* beacon: a soft pillar of light and a hot dot */}
              <mesh position={[0, 0.14, 0]}>
                <cylinderGeometry args={[0.004, 0.022, 0.28, 10, 1, true]} />
                <meshBasicMaterial color="#ffe2a0" transparent opacity={0.45} blending={THREE.AdditiveBlending} depthWrite={false} toneMapped={false} />
              </mesh>
              <mesh position={[0, 0.012, 0]}>
                <sphereGeometry args={[0.035, 16, 16]} />
                <meshBasicMaterial color={new THREE.Color(PALETTE.malt).multiplyScalar(2)} toneMapped={false} />
              </mesh>
              {/* bigger invisible hit area for fingers (drawn with no colour or depth, so hidden objects stay unclickable) */}
              <mesh position={[0, 0.12, 0]}>
                <sphereGeometry args={[0.16, 8, 8]} />
                <meshBasicMaterial colorWrite={false} depthWrite={false} />
              </mesh>
              {i === ORIGIN && (
                <sprite position={[0, 0.42, 0]} scale={[0.62, 0.21, 1]}>
                  <spriteMaterial map={originTag} transparent depthWrite={false} toneMapped={false} />
                </sprite>
              )}
            </group>
          )
        })}
        <mesh ref={pulse} geometry={ringGeo}>
          <meshBasicMaterial color={PALETTE.malt} transparent opacity={0.6} side={THREE.DoubleSide} depthWrite={false} toneMapped={false} />
        </mesh>
      </group>
    </group>
  )
}
