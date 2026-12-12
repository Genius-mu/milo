'use client'

import { Suspense, useEffect, useState } from 'react'
import { Canvas } from '@react-three/fiber'
import { AdaptiveDpr, Environment, Lightformer, PerformanceMonitor } from '@react-three/drei'
import { scrollState } from '@/lib/scrollState'
import Tin from './Tin'
import Pour from './Pour'
import ActivGo from './ActivGo'
import GrainLine from './GrainLine'
import Gates from './Gates'
import Globe from './Globe'
import Ball from './Ball'
import Packs from './Packs'
import Mug from './Mug'
import Tomorrow from './Tomorrow'

function hasWebGL() {
  try {
    const c = document.createElement('canvas')
    return !!(c.getContext('webgl2') || c.getContext('webgl'))
  } catch {
    return false
  }
}

/** One shared, fixed, transparent canvas behind the whole page. */
export default function Stage() {
  const [ok, setOk] = useState<boolean | null>(null)
  const [dpr, setDpr] = useState<number>(1.5)

  useEffect(() => {
    const supported = hasWebGL()
    setOk(supported)
    if (scrollState.lowPower) setDpr(1)
    if (!supported) document.documentElement.classList.add('ready', 'no-webgl')
  }, [])

  if (!ok) return null

  return (
    <div className="stage" aria-hidden="true">
      <Canvas
        dpr={[1, dpr]}
        camera={{ position: [0, 0, 8], fov: 35, near: 0.1, far: 60 }}
        gl={{ antialias: true, alpha: true, powerPreference: 'high-performance' }}
        style={{ touchAction: 'pan-y' }}
        onCreated={({ gl }) => {
          gl.domElement.style.touchAction = 'pan-y'
          // Let the intro fade once the first frames are drawn.
          requestAnimationFrame(() => requestAnimationFrame(() => document.documentElement.classList.add('ready')))
        }}
      >
        <PerformanceMonitor
          onDecline={() => {
            scrollState.lowPower = true
            setDpr(1)
          }}
        />
        <AdaptiveDpr pixelated={false} />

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

        <Suspense fallback={null}>
          <Tin />
          <Pour />
          <ActivGo />
          <GrainLine />
          <Gates />
          <Globe />
          <Ball />
          <Packs />
          <Mug />
          <Tomorrow />
        </Suspense>
      </Canvas>
    </div>
  )
}
