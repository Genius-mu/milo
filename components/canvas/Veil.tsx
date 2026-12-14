'use client'

import { useMemo } from 'react'
import * as THREE from 'three'
import { useFrame } from '@react-three/fiber'
import { immersion } from '@/lib/immersion'

const vert = /* glsl */ `
varying vec2 vUv;
void main() {
  vUv = uv;
  gl_Position = vec4(position.xy, -1.0, 1.0);
}
`

const frag = /* glsl */ `
uniform float uVeil;
uniform float uTime;
uniform float uAspect;
varying vec2 vUv;

float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float noise(vec2 p) {
  vec2 i = floor(p), f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1, 0)), u.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), u.x), u.y);
}
float fbm(vec2 p) {
  float v = 0.0, a = 0.5;
  for (int i = 0; i < 5; i++) { v += a * noise(p); p *= 2.03; a *= 0.5; }
  return v;
}

void main() {
  vec2 uv = vUv;
  uv.x *= uAspect;
  // Marbled chocolate milk swirling past the lens.
  vec2 q = vec2(fbm(uv * 2.0 + uTime * 0.15), fbm(uv * 2.0 - uTime * 0.12 + 4.0));
  float m = fbm(uv * 2.5 + q * 2.2 + vec2(0.0, uTime * 0.25));
  vec3 milk = vec3(0.93, 0.86, 0.76);
  vec3 choc = vec3(0.36, 0.2, 0.1);
  vec3 col = mix(choc, milk, smoothstep(0.35, 0.75, m) * 0.55);
  // Bubbles drifting up.
  vec2 cell = vec2(uv.x * 7.0, uv.y * 5.0 - uTime * 0.6);
  vec2 id = floor(cell);
  vec2 f = fract(cell) - 0.5 + (vec2(hash(id), hash(id + 3.1)) - 0.5) * 0.5;
  float b = smoothstep(0.1, 0.07, length(f)) * smoothstep(0.02, 0.07, length(f)) * step(0.85, hash(id + 7.0));
  col += b * 0.18;
  // The edges arrive first, so the veil closes in like liquid over the lens.
  float edge = length(vUv - 0.5) * 1.4;
  float a = smoothstep(edge - 0.25, edge + 0.05, uVeil * 1.35 + (m - 0.5) * 0.25) * smoothstep(0.0, 0.1, uVeil);
  gl_FragColor = vec4(col, a);
  #include <colorspace_fragment>
}
`

/** Full-screen liquid that sweeps over the lens while the camera jumps in or out of the drink. */
export default function Veil() {
  const mat = useMemo(
    () =>
      new THREE.ShaderMaterial({
        vertexShader: vert,
        fragmentShader: frag,
        transparent: true,
        depthTest: false,
        depthWrite: false,
        toneMapped: false,
        uniforms: { uVeil: { value: 0 }, uTime: { value: 0 }, uAspect: { value: 1 } },
      }),
    [],
  )
  useFrame((state, _dt) => {
    mat.uniforms.uVeil.value = immersion.veil
    mat.uniforms.uTime.value = state.clock.elapsedTime
    mat.uniforms.uAspect.value = state.size.width / Math.max(1, state.size.height)
  })
  return (
    <mesh frustumCulled={false} renderOrder={1000} material={mat} visible>
      <planeGeometry args={[2, 2]} />
    </mesh>
  )
}
