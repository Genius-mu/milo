'use client'

import { useMemo, useRef } from 'react'
import * as THREE from 'three'
import { useFrame } from '@react-three/fiber'
import { cloudGeometry, driftMaterial, pointScale, SHAPE } from '@/lib/particles'
import { scrollState, smooth } from '@/lib/scrollState'
import { getAnchor } from './helpers'

/** Malt dust hanging in the light around the hero tin, with a few soft bokeh dots in front. */
export default function HeroDust() {
  const group = useRef<THREE.Group>(null!)
  const k = scrollState.lowPower ? 0.4 : 1
  const dust = useMemo(
    () => ({
      geo: cloudGeometry(Math.round(420 * k), [3.2, 2.6, 2.2], 11, [0.4, 1.3]),
      mat: driftMaterial({ color: '#f2c46a', size: 0.05, shape: SHAPE.granule, box: [3.2, 2.6, 2.2], wander: 0.25, rise: 0.04, bright: 1.6 }),
    }),
    [k],
  )
  const bokeh = useMemo(
    () => ({
      geo: cloudGeometry(28, [5, 3, 1], 12, [1.5, 3.5]),
      mat: driftMaterial({ color: '#ffd98a', size: 0.12, shape: SHAPE.bokeh, box: [5, 3, 1], wander: 0.4, additive: true, opacity: 0.4 }),
    }),
    [],
  )

  useFrame((state) => {
    const w = smooth(scrollState.sections.hero.w)
    const g = group.current
    g.visible = w > 0.01
    if (!g.visible) return
    const a = getAnchor(state)
    const t = state.clock.elapsedTime * (scrollState.reducedMotion ? 0.2 : 1)
    g.position.set(a.x, a.y, 0)
    g.scale.setScalar(a.s)
    const scale = pointScale(state.size, state.viewport.dpr)
    dust.mat.uniforms.uScale.value = scale
    bokeh.mat.uniforms.uScale.value = scale
    dust.mat.uniforms.uTime.value = t
    dust.mat.uniforms.uOpacity.value = w
    bokeh.mat.uniforms.uTime.value = t * 0.5
    bokeh.mat.uniforms.uOpacity.value = 0.4 * w
  })

  return (
    <group ref={group}>
      <points geometry={dust.geo} material={dust.mat} frustumCulled={false} />
      <points geometry={bokeh.geo} material={bokeh.mat} position={[0, 0, 3]} frustumCulled={false} />
    </group>
  )
}
