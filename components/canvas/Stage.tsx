'use client'

import { Suspense, useEffect, useRef, useState } from 'react'
import * as THREE from 'three'
import type { Object3D } from 'three'
import { Canvas, useFrame } from '@react-three/fiber'
import { AdaptiveDpr, Environment, Lightformer, PerformanceMonitor } from '@react-three/drei'
import { scrollState } from '@/lib/scrollState'
import Tin from './Tin'
import Pour from './Pour'
import ActivGo from './ActivGo'
import GrainLine from './GrainLine'
import Gates from './Gates'
import Globe from './Globe'
import Hoop from './Hoop'
import Packs from './Packs'
import Mug from './Mug'
import Tomorrow from './Tomorrow'
import CameraRig from './CameraRig'
import Backdrop from './Backdrop'
import Veil from './Veil'
import InsideDrink from './InsideDrink'
import HeroDust from './HeroDust'
import BuildCup from './BuildCup'
import HeroType from './HeroType'
import PostFX from './PostFX'

function hasWebGL() {
  try {
    const c = document.createElement('canvas')
    return !!(c.getContext('webgl2') || c.getContext('webgl'))
  } catch {
    return false
  }
}

/** The raycaster also hits hidden objects; only count what is on screen. */
function shown(o: Object3D | null) {
  for (; o; o = o.parent) if (!o.visible) return false
  return true
}

/**
 * Re-test the pointer while the page scrolls under a still mouse, so an object
 * that scrolls away gets its pointer-out (hover and cursor never get stuck).
 */
function PointerSync() {
  const lastY = useRef(-1)
  useFrame((state) => {
    const y = window.scrollY
    if (y === lastY.current) return
    lastY.current = y
    state.events.update?.()
  })
  return null
}

/** One shared, fixed, transparent canvas behind the whole page. */
export default function Stage() {
  // Stage only runs in the browser (StageLoader loads it with ssr: false), so these can be read up front.
  const [ok] = useState(hasWebGL)
  const [dpr, setDpr] = useState(() => (scrollState.lowPower ? 1 : 1.5))
  // Bloom, vignette and grain are skipped on weak devices (and dropped if the frame rate falls).
  const [lowFX, setLowFX] = useState(() => scrollState.lowPower)

  useEffect(() => {
    if (!ok) document.documentElement.classList.add('ready', 'no-webgl')
  }, [ok])

  if (!ok) return null

  return (
    <div className="stage" aria-hidden="true">
      <Canvas
        dpr={[1, dpr]}
        camera={{ position: [0, 0, 8], fov: 35, near: 0.1, far: 60 }}
        gl={{ antialias: true, alpha: false, powerPreference: 'high-performance', toneMapping: THREE.NeutralToneMapping }}
        style={{ touchAction: 'pan-y' }}
        onCreated={({ gl, setEvents }) => {
          gl.domElement.style.touchAction = 'pan-y'
          setEvents({ filter: (hits) => hits.filter((h) => shown(h.object)) })
          // Let the intro fade once the first frames are drawn.
          requestAnimationFrame(() => requestAnimationFrame(() => document.documentElement.classList.add('ready')))
        }}
      >
        <PerformanceMonitor
          onDecline={() => {
            scrollState.lowPower = true
            setDpr(1)
            setLowFX(true)
          }}
        />
        <AdaptiveDpr pixelated={false} />
        <PointerSync />

        <ambientLight intensity={0.55} />
        <directionalLight position={[4, 6, 5]} intensity={1.7} />
        <directionalLight position={[-5, 2, -3]} intensity={0.9} color="#ffd27a" />
        <pointLight position={[0, -3, 3]} intensity={6} distance={12} color="#9fffc8" />

        {/* Reflections from procedural light panels: no HDR download. */}
        <Environment resolution={128} frames={1}>
          <Lightformer intensity={2.2} position={[0, 4, 4]} scale={[8, 2, 1]} />
          <Lightformer intensity={1.2} position={[-5, 0, 2]} rotation-y={Math.PI / 2} scale={[6, 3, 1]} color="#ffe2a8" />
          <Lightformer intensity={1.0} position={[5, 1, 0]} rotation-y={-Math.PI / 2} scale={[6, 3, 1]} color="#c8ffe0" />
          <Lightformer intensity={0.6} position={[0, -4, 0]} rotation-x={Math.PI / 2} scale={[10, 10, 1]} color="#0b7a3d" />
        </Environment>

        <CameraRig />
        <Backdrop />

        <Suspense fallback={null}>
          <HeroType />
          <HeroDust />
          <Tin />
          <Pour />
          <ActivGo />
          <GrainLine />
          <Gates />
          <Globe />
          <Hoop />
          <Packs />
          <Mug />
          <Tomorrow />
          <InsideDrink />
          <BuildCup />
        </Suspense>

        <Veil />
        {!lowFX && <PostFX />}
      </Canvas>
    </div>
  )
}
