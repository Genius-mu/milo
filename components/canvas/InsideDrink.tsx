'use client'

import { useMemo, useRef } from 'react'
import * as THREE from 'three'
import { useFrame } from '@react-three/fiber'
import { INSIDE, immersion } from '@/lib/immersion'
import { cloudGeometry, driftMaterial, pointScale, SHAPE } from '@/lib/particles'
import { scrollState, smooth } from '@/lib/scrollState'
import { damp } from './helpers'

const BOX: [number, number, number] = [7, 4.5, 5]

/**
 * Scene 3, from inside the drink: the three ingredients float around you —
 * malt granules, milk droplets, cocoa flakes — and the one the copy is talking
 * about glows forward while the others sink back.
 */
export default function InsideDrink() {
  const group = useRef<THREE.Group>(null!)
  const low = scrollState.lowPower
  const k = low ? 0.45 : 1

  const layers = useMemo(() => {
    const make = (count: number, seed: number, size: [number, number], mat: THREE.ShaderMaterial) => ({ geo: cloudGeometry(Math.round(count * k), BOX, seed, size), mat })
    return {
      malt: make(1100, 1, [0.5, 1.4], driftMaterial({ color: '#e3a640', size: 0.09, shape: SHAPE.granule, box: BOX, wander: 0.35 })),
      milk: make(190, 2, [0.5, 1.3], driftMaterial({ color: '#f6efe3', size: 0.1, shape: SHAPE.droplet, box: BOX, wander: 0.5 })),
      cocoa: make(1000, 3, [0.5, 1.5], driftMaterial({ color: '#5a321a', size: 0.12, shape: SHAPE.flake, box: BOX, wander: 0.4 })),
      bubbles: make(220, 4, [0.4, 1.2], driftMaterial({ color: '#fff3e0', size: 0.1, shape: SHAPE.bubble, box: BOX, rise: 0.45, wander: 0.15, opacity: 0.55 })),
      bokeh: make(70, 5, [1.5, 4], driftMaterial({ color: '#f3c98f', size: 0.22, shape: SHAPE.bokeh, box: [9, 5, 2.5], wander: 0.6, opacity: 0.35, additive: true })),
    }
  }, [k])
  const focus = useRef([1, 1, 1])

  useFrame((state, dt) => {
    const g = group.current
    g.visible = immersion.inDrink
    if (!g.visible) return
    const t = state.clock.elapsedTime * (scrollState.reducedMotion ? 0.25 : 1)
    const ins = scrollState.sections.inside
    const ag = scrollState.sections.activgo
    // Which ingredient is in focus (inside scene), or none (the atom takes over).
    const insideLeads = ins.w >= ag.w
    const atomLead = smooth(ag.w)

    const targets = [0, 1, 2].map((i) => (insideLeads ? (i === ins.step ? 1.35 : 0.42) : 0.3))
    focus.current = focus.current.map((f, i) => damp(f, targets[i], 4, dt))

    const scale = pointScale(state.size, state.viewport.dpr)
    Object.values(layers).forEach((l) => (l.mat.uniforms.uScale.value = scale))
    const list = [layers.malt, layers.milk, layers.cocoa] as const
    list.forEach((l, i) => {
      const u = l.mat.uniforms
      u.uTime.value = t
      u.uBright.value = 0.55 + focus.current[i] * 0.55
      u.uOpacity.value = 0.35 + focus.current[i] * 0.5
      u.uSize.value = [0.09, 0.1, 0.12][i] * (0.75 + focus.current[i] * 0.3)
    })
    layers.bubbles.mat.uniforms.uTime.value = t
    layers.bokeh.mat.uniforms.uTime.value = t * 0.5
    layers.bokeh.mat.uniforms.uOpacity.value = 0.35 * (1 - atomLead * 0.5)

    g.rotation.y = Math.sin(t * 0.05) * 0.15
  })

  return (
    <group ref={group} position={INSIDE} visible={false}>
      {Object.entries(layers).map(([key, l]) => (
        <points key={key} geometry={l.geo} material={l.mat} frustumCulled={false} />
      ))}
    </group>
  )
}
