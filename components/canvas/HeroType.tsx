'use client'

import { useRef } from 'react'
import * as THREE from 'three'
import { useFrame } from '@react-three/fiber'
import { Text } from '@react-three/drei'
import { scrollState, smooth } from '@/lib/scrollState'
import { getAnchor } from './helpers'

/**
 * Giant ghosted MILO letters standing behind the hero tin, so the tin floats
 * in front of the word. They drift sideways as you start to scroll.
 */
export default function HeroType() {
  const group = useRef<THREE.Group>(null!)
  const text = useRef<THREE.Mesh>(null!)

  useFrame((state) => {
    const hero = scrollState.sections.hero
    const w = smooth(hero.w)
    const g = group.current
    g.visible = w > 0.01
    if (!g.visible) return
    const a = getAnchor(state)
    g.position.set(a.x + (a.mobile ? 0 : 0.35) * a.s - hero.p * 2.2, a.y + 0.05 * a.s, -3.2)
    g.scale.setScalar(a.s * (a.mobile ? 0.8 : 1))
    g.rotation.y = scrollState.pointer.x * -0.05
    // Shrinks away as the hero leaves (changing the outline every frame would re-layout the text).
    g.scale.multiplyScalar(0.85 + 0.15 * w)
  })

  return (
    <group ref={group}>
      <Text
        ref={text}
        font="/fonts/anton.woff"
        fontSize={3.1}
        letterSpacing={0.02}
        anchorX="center"
        anchorY="middle"
        color="#ffffff"
        fillOpacity={0.14}
        material-transparent
        material-depthWrite={false}
      >
        MILO
      </Text>
    </group>
  )
}
