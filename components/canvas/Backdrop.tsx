'use client'

import { useMemo } from 'react'
import * as THREE from 'three'
import { useFrame } from '@react-three/fiber'
import { immersion } from '@/lib/immersion'
import { scrollState } from '@/lib/scrollState'

/** The page themes, mirrored from globals.css (bg = base, bg2 = the glow behind the 3D). */
const THEMES: Record<string, [string, string]> = {
  green: ['#064a25', '#0b7a3d'],
  cream: ['#f6efe2', '#fff9ee'],
  cocoa: ['#24150c', '#3b2416'],
  gold: ['#f2b632', '#ffcf5a'],
}

const vert = /* glsl */ `
varying vec2 vUv;
void main() {
  vUv = uv;
  gl_Position = vec4(position.xy, 0.9999, 1.0);
}
`

const frag = /* glsl */ `
uniform vec3 uBg;
uniform vec3 uBg2;
uniform vec2 uGlow;
uniform float uAspect;
uniform float uTime;
uniform float uInside;
varying vec2 vUv;

float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float noise(vec2 p) {
  vec2 i = floor(p), f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1, 0)), u.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), u.x), u.y);
}

void main() {
  // Page: theme colour with a soft glow where the 3D sits.
  vec2 p = vUv - uGlow;
  p.x *= uAspect;
  float glow = smoothstep(0.9, 0.0, length(p));
  vec3 page = mix(uBg, uBg2, glow * 0.9);

  // Inside the drink: deep chocolate, lighter towards the surface, with slow light shafts.
  float y = vUv.y;
  vec3 deep = vec3(0.075, 0.035, 0.016);
  vec3 lit = vec3(0.42, 0.24, 0.12);
  vec3 liquid = mix(deep, lit, pow(y, 1.8));
  float x = (vUv.x - 0.5) * uAspect;
  float shafts = 0.0;
  for (int i = 0; i < 4; i++) {
    float fi = float(i);
    float band = sin((x + y * 0.35) * (3.0 + fi * 1.7) + uTime * (0.08 + fi * 0.03) + fi * 2.1);
    shafts += smoothstep(0.75, 1.0, band) * (0.35 - fi * 0.06);
  }
  float flicker = noise(vec2(x * 3.0, y * 2.0 - uTime * 0.05));
  liquid += vec3(0.95, 0.66, 0.38) * shafts * pow(y, 2.2) * 0.32 * (0.6 + 0.4 * flicker);
  liquid *= 0.82 + 0.18 * noise(vUv * 6.0 + uTime * 0.02);

  gl_FragColor = vec4(mix(page, liquid, uInside), 1.0);
  #include <colorspace_fragment>
}
`

/**
 * The canvas paints its own background (the page colours, crossfading like the CSS did),
 * so bloom and grain can glow over everything, and it turns into the inside of the drink.
 */
export default function Backdrop() {
  const mat = useMemo(
    () =>
      new THREE.ShaderMaterial({
        vertexShader: vert,
        fragmentShader: frag,
        depthTest: false,
        depthWrite: false,
        toneMapped: false,
        uniforms: {
          uBg: { value: new THREE.Color(THEMES.green[0]) },
          uBg2: { value: new THREE.Color(THEMES.green[1]) },
          uGlow: { value: new THREE.Vector2(0.74, 0.52) },
          uAspect: { value: 1 },
          uTime: { value: 0 },
          uInside: { value: 0 },
        },
      }),
    [],
  )
  const target = useMemo(() => ({ a: new THREE.Color(), b: new THREE.Color() }), [])

  useFrame((state, dt) => {
    const u = mat.uniforms
    const theme = THEMES[document.documentElement.dataset.theme || 'green'] ?? THEMES.green
    target.a.set(theme[0])
    target.b.set(theme[1])
    const k = 1 - Math.exp(-dt * 4)
    ;(u.uBg.value as THREE.Color).lerp(target.a, k)
    ;(u.uBg2.value as THREE.Color).lerp(target.b, k)
    const aspect = state.size.width / Math.max(1, state.size.height)
    u.uAspect.value = aspect
    ;(u.uGlow.value as THREE.Vector2).set(aspect < 0.85 ? 0.5 : 0.74, aspect < 0.85 ? 0.74 : 0.52)
    u.uTime.value = state.clock.elapsedTime * (scrollState.reducedMotion ? 0.2 : 1)
    u.uInside.value = immersion.inDrink ? 1 : 0
  })

  return (
    <mesh frustumCulled={false} renderOrder={-1000} material={mat}>
      <planeGeometry args={[2, 2]} />
    </mesh>
  )
}
