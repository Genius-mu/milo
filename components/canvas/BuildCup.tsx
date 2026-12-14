'use client'

import { useMemo, useRef } from 'react'
import * as THREE from 'three'
import { useFrame } from '@react-three/fiber'
import { pointScale, SHAPE, streamGeometry, streamMaterial } from '@/lib/particles'
import { scrollState } from '@/lib/scrollState'
import { PALETTE } from '@/lib/textures'
import { damp, fade, getAnchor, vis } from './helpers'

const MILK = new THREE.Color('#efe2cf')
const CHOC = new THREE.Color('#4a2814')
const TOP = 0.42

/** Build your Milo: a cup that changes as the visitor picks hot/cold, spoons and crunch. */
export default function BuildCup() {
  const group = useRef<THREE.Group>(null!)
  const mug = useRef<THREE.Group>(null!)
  const glass = useRef<THREE.Group>(null!)
  const ice = useRef<THREE.Group>(null!)
  const heap = useRef<THREE.Mesh>(null!)
  const steam = useRef<THREE.InstancedMesh>(null!)
  const drinkMats = useRef<THREE.MeshStandardMaterial[]>([])
  const mix = useRef({ hot: 1, crunch: 0.5, spoons: 4 })
  const pour = useRef({ last: -1, start: -10 })
  const color = useMemo(() => new THREE.Color(), [])
  const dummy = useMemo(() => new THREE.Object3D(), [])

  const mugGeo = useMemo(() => {
    const pts = [
      [0, -0.6],
      [0.5, -0.6],
      [0.56, -0.5],
      [0.6, 0.55],
      [0.54, 0.58],
      [0.52, -0.45],
      [0, -0.45],
    ].map(([x, y]) => new THREE.Vector2(x, y))
    return new THREE.LatheGeometry(pts, 64)
  }, [])
  const streamGeo = useMemo(() => streamGeometry(scrollState.lowPower ? 300 : 700), [])
  const streamMat = useMemo(() => streamMaterial({ color: '#6b3f22', size: 0.05, shape: SHAPE.granule }), [])

  useFrame((state, dt) => {
    const w = vis('build')
    const g = group.current
    g.visible = w > 0.01
    if (!g.visible) return
    fade(g, w)
    const a = getAnchor(state)
    const t = state.clock.elapsedTime
    const b = scrollState.build

    g.position.set(a.x, a.y - 0.1 * a.s + (1 - w) * -0.6, 0)
    g.scale.setScalar(a.s * 1.05)
    g.rotation.set(0.28 - scrollState.pointer.y * 0.1, -0.5 + scrollState.pointer.x * 0.3 + t * 0.12, 0)

    const m = mix.current
    m.hot = damp(m.hot, b.hot ? 1 : 0, 6, dt)
    m.crunch = damp(m.crunch, b.crunch / 2, 5, dt)
    m.spoons = damp(m.spoons, b.spoons, 4, dt)

    mug.current.scale.setScalar(Math.max(0.001, m.hot))
    glass.current.scale.setScalar(Math.max(0.001, 1 - m.hot))
    ice.current.visible = m.hot < 0.9
    ice.current.children.forEach((cube, i) => {
      cube.position.y = TOP + Math.sin(t * 1.5 + i) * 0.03
      cube.rotation.y = t * 0.3 + i
    })

    // more spoons = darker drink
    color.copy(MILK).lerp(CHOC, 0.15 + ((m.spoons - 1) / 5) * 0.75)
    drinkMats.current.forEach((mat) => mat.color.copy(color))
    heap.current.scale.set(0.3 + m.crunch * 0.7, Math.max(0.001, m.crunch), 0.3 + m.crunch * 0.7)
    heap.current.visible = m.crunch > 0.02

    // steam when hot
    for (let i = 0; i < 16; i++) {
      const k = (t * 0.35 + i / 16) % 1
      const ang = i * 2.4
      dummy.position.set(Math.cos(ang) * 0.2 + Math.sin(t + i) * 0.05, 0.6 + k * 1.1, Math.sin(ang) * 0.2)
      dummy.scale.setScalar((0.06 + k * 0.14) * m.hot * Math.sin(k * Math.PI))
      dummy.updateMatrix()
      steam.current.setMatrixAt(i, dummy.matrix)
    }
    steam.current.instanceMatrix.needsUpdate = true

    // a spoonful of powder falls in whenever the spoon count changes
    if (b.spoons !== pour.current.last) {
      if (pour.current.last !== -1) pour.current.start = t
      pour.current.last = b.spoons
    }
    const since = t - pour.current.start
    const u = streamMat.uniforms
    u.uTime.value = t
    u.uFlow.value = since < 0.7 ? 1 : 0
    u.uScale.value = pointScale(state.size, state.viewport.dpr) * g.scale.x
    ;(u.uFrom.value as THREE.Vector3).set(0.05, 1.9, 0)
    ;(u.uTo.value as THREE.Vector3).set(0, TOP, 0)
  })

  const drinkMat = (m: THREE.MeshStandardMaterial | null) => {
    if (m && !drinkMats.current.includes(m)) drinkMats.current.push(m)
  }

  return (
    <group ref={group}>
      {/* hot: ceramic mug with a green band */}
      <group ref={mug}>
        <mesh geometry={mugGeo}>
          <meshStandardMaterial color={PALETTE.milk} roughness={0.22} side={THREE.DoubleSide} />
        </mesh>
        <mesh position={[0.66, 0.05, 0]}>
          <torusGeometry args={[0.24, 0.06, 16, 32, Math.PI * 1.3]} />
          <meshStandardMaterial color={PALETTE.milk} roughness={0.22} />
        </mesh>
        <mesh position={[0, -0.05, 0]}>
          <cylinderGeometry args={[0.585, 0.565, 0.12, 64, 1, true]} />
          <meshStandardMaterial color={PALETTE.green} roughness={0.3} />
        </mesh>
        <mesh position={[0, TOP, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <circleGeometry args={[0.53, 48]} />
          <meshStandardMaterial ref={drinkMat} color="#8a5634" roughness={0.25} />
        </mesh>
      </group>
      {/* cold: tall glass */}
      <group ref={glass}>
        <mesh>
          <cylinderGeometry args={[0.5, 0.42, 1.25, 48, 1, true]} />
          <meshPhysicalMaterial color="#ffffff" transparent opacity={0.22} roughness={0.05} clearcoat={1} side={THREE.DoubleSide} depthWrite={false} />
        </mesh>
        <mesh position={[0, -0.1, 0]}>
          <cylinderGeometry args={[0.46, 0.4, 1.02, 40]} />
          <meshStandardMaterial ref={drinkMat} color="#8a5634" roughness={0.3} />
        </mesh>
      </group>
      <group ref={ice}>
        {[0, 1, 2].map((i) => (
          <mesh key={i} position={[Math.cos(i * 2.1) * 0.2, TOP, Math.sin(i * 2.1) * 0.2]}>
            <boxGeometry args={[0.2, 0.2, 0.2]} />
            <meshPhysicalMaterial color="#e8f6ff" transparent opacity={0.55} roughness={0.05} clearcoat={1} />
          </mesh>
        ))}
      </group>
      {/* crunchy top */}
      <mesh ref={heap} position={[0, TOP + 0.02, 0]}>
        <coneGeometry args={[0.42, 0.4, 40]} />
        <meshStandardMaterial color="#6b4026" roughness={0.95} />
      </mesh>
      <instancedMesh ref={steam} args={[undefined, undefined, 16]} frustumCulled={false}>
        <sphereGeometry args={[1, 12, 12]} />
        <meshBasicMaterial color="#ffffff" transparent opacity={0.22} depthWrite={false} />
      </instancedMesh>
      <points geometry={streamGeo} material={streamMat} frustumCulled={false} />
    </group>
  )
}
