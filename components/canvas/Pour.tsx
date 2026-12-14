'use client'

import { useMemo, useRef } from 'react'
import * as THREE from 'three'
import { useFrame, type ThreeEvent } from '@react-three/fiber'
import { immersion } from '@/lib/immersion'
import { scrollState, smooth } from '@/lib/scrollState'
import { pointScale, SHAPE, streamGeometry, streamMaterial } from '@/lib/particles'
import { damp, getAnchor, tinMouth, vis } from './helpers'
import { useStirSim } from './useStirSim'

const GLASS_H = 1.3
const GLASS_R = 0.56
const FILL = 0.8
const SURFACE_Y = -GLASS_H / 2 + GLASS_H * FILL
const SURFACE_R = 0.52

const surfaceFrag = /* glsl */ `
uniform sampler2D uDye;
uniform vec3 uMilk;
uniform vec3 uChoc;
uniform float uTexel;
uniform float uTime;
varying vec2 vUv;
void main() {
  float d = texture2D(uDye, vUv).r;
  float m = smoothstep(0.0, 0.85, d);
  vec3 col = mix(uMilk, uChoc, m);
  // the dye's slope stands in for ripples, so the swirls catch the light
  float dx = texture2D(uDye, vUv + vec2(uTexel, 0.0)).r - texture2D(uDye, vUv - vec2(uTexel, 0.0)).r;
  float dy = texture2D(uDye, vUv + vec2(0.0, uTexel)).r - texture2D(uDye, vUv - vec2(0.0, uTexel)).r;
  vec3 n = normalize(vec3(-dx * 2.5, -dy * 2.5, 1.0));
  float spec = pow(max(dot(n, normalize(vec3(-0.35, 0.45, 1.0))), 0.0), 70.0);
  float r = length(vUv - 0.5) * 2.0;
  col = mix(col, col * 1.1 + 0.04, smoothstep(0.82, 1.0, r)); // meniscus at the rim
  col *= 0.92 + 0.08 * sin(r * 40.0 - uTime * 2.0) * smoothstep(0.6, 1.0, r) * 0.5;
  col += spec * 0.55;
  gl_FragColor = vec4(col, 1.0);
  #include <colorspace_fragment>
}
`
const surfaceVert = /* glsl */ `
varying vec2 vUv;
void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }
`

/** Scene 2: powder streams into the milk, then you stir it, then we dive in. */
export default function Pour() {
  const group = useRef<THREE.Group>(null!)
  const side = useRef<THREE.MeshStandardMaterial>(null!)
  const spoon = useRef<THREE.Group>(null!)
  const stream = useRef<THREE.Points>(null!)

  const lowPower = scrollState.lowPower
  const sim = useStirSim(lowPower ? 128 : 256)
  const count = lowPower ? 700 : 1800

  const streamGeo = useMemo(() => streamGeometry(count), [count])
  const streamMat = useMemo(() => streamMaterial({ color: '#6b3f22', size: 0.05, shape: SHAPE.granule }), [])
  const surfaceMat = useMemo(
    () =>
      new THREE.ShaderMaterial({
        vertexShader: surfaceVert,
        fragmentShader: surfaceFrag,
        uniforms: {
          uDye: { value: null },
          uMilk: { value: new THREE.Color('#f4ece0') },
          uChoc: { value: new THREE.Color('#6a3b1f') },
          uTexel: { value: 1 / (lowPower ? 128 : 256) },
          uTime: { value: 0 },
        },
      }),
    [lowPower],
  )

  const stir = useRef({ spin: 0, ptr: new THREE.Vector2(0.5, 0.5), vel: new THREE.Vector2(), on: 0, lastT: 0, lastAng: 0, auto: 0, spoonAng: 0 })
  const local = useMemo(() => new THREE.Vector3(), [])
  const world = useMemo(() => new THREE.Vector3(), [])
  const reset = useRef(true)

  const onStir = (e: ThreeEvent<PointerEvent>) => {
    if (immersion.stir < 0.3 || !e.uv) return
    const s = stir.current
    const now = performance.now() / 1000
    const dt = Math.max(1 / 120, now - s.lastT)
    const u = e.uv
    if (now - s.lastT < 0.15) {
      s.vel.set((u.x - s.ptr.x) / dt, (u.y - s.ptr.y) / dt).clampLength(0, 4)
      const ang = Math.atan2(u.y - 0.5, u.x - 0.5)
      let da = ang - s.lastAng
      da = Math.atan2(Math.sin(da), Math.cos(da))
      s.spin = THREE.MathUtils.clamp(s.spin + (da / dt) * 0.08, -6, 6)
    }
    s.lastAng = Math.atan2(u.y - 0.5, u.x - 0.5)
    s.ptr.set(u.x, u.y)
    s.lastT = now
    s.on = 1
  }

  useFrame((state, dt) => {
    const S = scrollState.sections.pour
    const pin = S.pin
    const t = state.clock.elapsedTime
    const a = getAnchor(state)
    const g = group.current

    const onStage = !immersion.inDrink && (S.w > 0.02 || immersion.overhead > 0.01)
    const show = immersion.inDrink ? 0 : Math.max(vis('pour'), immersion.overhead > 0.02 && S.w > 0.05 ? 1 : 0)
    g.visible = show > 0.01
    g.position.set(a.x - 0.35 * a.s, a.y - 0.55 * a.s, 0.2)
    g.scale.setScalar(a.s * 1.05)

    // Where the drink's surface is, for the camera.
    world.set(0, SURFACE_Y, 0)
    g.localToWorld(world)
    immersion.surface.copy(world)
    immersion.surfaceR = SURFACE_R * g.scale.x

    // ---- the drink simulation (only while this scene is around) ----
    if (onStage) {
      if (pin < 0.04) reset.current = true
      const flow = smooth((pin - 0.12) / 0.06) * (1 - smooth((pin - 0.42) / 0.05))
      const s = stir.current
      // Auto-stir: a gentle spoon circles until the visitor takes over.
      const idle = s.on < 0.05
      s.auto = damp(s.auto, idle ? 1.4 * immersion.stir : 0, 3, dt)
      s.spin = damp(s.spin, s.auto, 0.9, dt)
      immersion.spin = s.spin
      s.on = damp(s.on, 0, 6, dt)
      s.spoonAng += s.auto * dt * 1.6
      let ptrOn = s.on
      const ptr = s.ptr
      const vel = s.vel
      if (idle && s.auto > 0.05) {
        // the auto spoon pushes the liquid where it is
        const r = 0.24
        const x = 0.5 + Math.cos(s.spoonAng) * r
        const y = 0.5 + Math.sin(s.spoonAng) * r
        vel.set(-Math.sin(s.spoonAng), Math.cos(s.spoonAng)).multiplyScalar(r * 1.6 * s.auto)
        ptr.set(x, y)
        ptrOn = 0.8
      }
      sim.step({ dt, time: t, spin: s.spin, ptr, ptrVel: vel, ptrOn, inject: flow * 1.0 + (pin > 0.12 && pin < 0.45 ? 0.15 : 0), reset: reset.current })
      reset.current = false
      surfaceMat.uniforms.uDye.value = sim.texture()
      surfaceMat.uniforms.uTime.value = t

      // spoon
      const sp = spoon.current
      sp.visible = immersion.stir > 0.05
      if (sp.visible) {
        const sx = (ptr.x - 0.5) * 2 * SURFACE_R
        const sz = -(ptr.y - 0.5) * 2 * SURFACE_R
        sp.position.set(sx, SURFACE_Y + 0.02, sz)
        sp.rotation.y = Math.atan2(sx, sz) + Math.PI
        sp.scale.setScalar(immersion.stir)
      }

      // powder stream (when the 3D tin pours, i.e. no Flow clip)
      const stMat = streamMat.uniforms
      stMat.uTime.value = t
      stMat.uScale.value = pointScale(state.size, state.viewport.dpr) * g.scale.x
      stMat.uFlow.value = scrollState.videoFound.pour ? 0 : flow
      g.worldToLocal(local.copy(tinMouth))
      ;(stMat.uFrom.value as THREE.Vector3).copy(local)
      ;(stMat.uTo.value as THREE.Vector3).set(0, SURFACE_Y, 0)
      stream.current.visible = !scrollState.videoFound.pour && flow > 0.01

      // the side of the drink darkens as it mixes
      const mixAmt = smooth((pin - 0.15) / 0.4) * 0.55 + immersion.stir * 0.15
      side.current.color.set('#f4ece0').lerp(new THREE.Color('#7a4a2b'), mixAmt)
    }

    // (no fade() here: it would make the transmissive glass see-through twice)
    g.scale.multiplyScalar(0.85 + 0.15 * show)
  })

  return (
    <group ref={group}>
      {/* glass */}
      <mesh renderOrder={2}>
        <cylinderGeometry args={[GLASS_R, GLASS_R * 0.84, GLASS_H, 64, 1, true]} />
        {lowPower ? (
          <meshPhysicalMaterial color="#ffffff" transparent opacity={0.2} roughness={0.05} clearcoat={1} side={THREE.DoubleSide} depthWrite={false} />
        ) : (
          <meshPhysicalMaterial color="#ffffff" transmission={1} thickness={0.12} roughness={0.04} ior={1.45} clearcoat={1} side={THREE.DoubleSide} />
        )}
      </mesh>
      <mesh position={[0, -GLASS_H / 2 + 0.03, 0]}>
        <cylinderGeometry args={[GLASS_R * 0.84, GLASS_R * 0.84, 0.06, 48]} />
        <meshPhysicalMaterial color="#ffffff" transparent opacity={0.35} roughness={0.05} clearcoat={1} />
      </mesh>
      {/* the drink */}
      <mesh position={[0, (-GLASS_H / 2 + SURFACE_Y) / 2 + 0.03, 0]}>
        <cylinderGeometry args={[SURFACE_R, GLASS_R * 0.8, SURFACE_Y + GLASS_H / 2 - 0.06, 48, 1, true]} />
        <meshStandardMaterial ref={side} color="#f4ece0" roughness={0.35} />
      </mesh>
      <mesh position={[0, SURFACE_Y, 0]} rotation={[-Math.PI / 2, 0, 0]} material={surfaceMat} onPointerMove={onStir}>
        <circleGeometry args={[SURFACE_R, 96]} />
      </mesh>
      {/* spoon */}
      <group ref={spoon} visible={false}>
        <mesh position={[0, 0.02, 0]} scale={[0.11, 0.035, 0.16]}>
          <sphereGeometry args={[1, 24, 16]} />
          <meshStandardMaterial color="#e6e9ec" metalness={1} roughness={0.18} />
        </mesh>
        <mesh position={[0, 0.62, 0.5]} rotation={[-0.9, 0, 0]}>
          <cylinderGeometry args={[0.018, 0.026, 1.5, 12]} />
          <meshStandardMaterial color="#e6e9ec" metalness={1} roughness={0.18} />
        </mesh>
      </group>
      <points ref={stream} geometry={streamGeo} material={streamMat} frustumCulled={false} />
    </group>
  )
}
