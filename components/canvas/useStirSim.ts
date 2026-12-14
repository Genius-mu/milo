'use client'

import { useEffect, useMemo, useRef } from 'react'
import * as THREE from 'three'
import { useThree } from '@react-three/fiber'

const vert = /* glsl */ `
varying vec2 vUv;
void main() { vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }
`

/**
 * One step of the drink: chocolate "dye" (0 = milk, 1 = chocolate) is carried by
 * a stirring flow. The flow spins faster near the middle than at the rim, which is
 * what draws the spiral streaks; the spoon (pointer) pushes the liquid locally.
 */
const advect = /* glsl */ `
uniform sampler2D uPrev;
uniform vec2 uTexel;
uniform float uDt;
uniform float uSpin;
uniform vec2 uPtr;
uniform vec2 uPtrVel;
uniform float uPtrOn;
uniform float uInject;
uniform float uTime;
uniform float uReset;
varying vec2 vUv;

void main() {
  vec2 p = vUv - 0.5;
  float r = length(p);
  float omega = uSpin * (1.35 - r * 2.2);
  vec2 vel = omega * vec2(-p.y, p.x);
  vec2 d = vUv - uPtr;
  vel += uPtrOn * uPtrVel * exp(-dot(d, d) * 120.0);
  float n = sin(vUv.x * 13.0 + uTime * 0.7) * cos(vUv.y * 11.0 - uTime * 0.6);
  vel += 0.02 * vec2(cos(n * 3.0), sin(n * 3.0)) * (abs(uSpin) * 0.25 + 0.15);
  vec2 src = vUv - vel * uDt;
  float dye = texture2D(uPrev, src).r;
  float nb = (texture2D(uPrev, src + vec2(uTexel.x, 0.0)).r + texture2D(uPrev, src - vec2(uTexel.x, 0.0)).r
            + texture2D(uPrev, src + vec2(0.0, uTexel.y)).r + texture2D(uPrev, src - vec2(0.0, uTexel.y)).r) * 0.25;
  dye = mix(dye, nb, 0.05 + min(abs(uSpin), 3.0) * 0.025);
  // powder landing, wobbling around the middle
  vec2 j = vec2(sin(uTime * 7.0), cos(uTime * 5.3)) * 0.05;
  float land = exp(-dot(p - j, p - j) * 110.0);
  dye += uInject * land * uDt * 5.0;
  dye *= step(r, 0.5);
  dye = clamp(dye, 0.0, 1.15);
  if (uReset > 0.5) {
    // start with milk already marbled by the powder (like the end of the pour clip)
    float a = atan(p.y, p.x);
    float marble = sin(a * 3.0 + r * 22.0 + sin(a * 5.0) * 1.5) * 0.5 + 0.5;
    dye = smoothstep(0.55, 0.95, marble) * smoothstep(0.5, 0.15, r) * 0.9 + exp(-r * r * 60.0) * 0.6;
  }
  gl_FragColor = vec4(dye, 0.0, 0.0, 1.0);
}
`

export type StirInput = { dt: number; time: number; spin: number; ptr: THREE.Vector2; ptrVel: THREE.Vector2; ptrOn: number; inject: number; reset: boolean }

/** Ping-pong simulation of the drink's surface. Returns the current dye texture and a step function. */
export function useStirSim(size: number) {
  const gl = useThree((s) => s.gl)
  const sim = useMemo(() => {
    const opts: THREE.RenderTargetOptions = { type: THREE.HalfFloatType, format: THREE.RGBAFormat, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter, depthBuffer: false, wrapS: THREE.ClampToEdgeWrapping, wrapT: THREE.ClampToEdgeWrapping }
    const targets = [new THREE.WebGLRenderTarget(size, size, opts), new THREE.WebGLRenderTarget(size, size, opts)]
    const mat = new THREE.ShaderMaterial({
      vertexShader: vert,
      fragmentShader: advect,
      uniforms: {
        uPrev: { value: null },
        uTexel: { value: new THREE.Vector2(1 / size, 1 / size) },
        uDt: { value: 0 },
        uSpin: { value: 0 },
        uPtr: { value: new THREE.Vector2() },
        uPtrVel: { value: new THREE.Vector2() },
        uPtrOn: { value: 0 },
        uInject: { value: 0 },
        uTime: { value: 0 },
        uReset: { value: 1 },
      },
    })
    const scene = new THREE.Scene()
    const quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), mat)
    quad.frustumCulled = false
    scene.add(quad)
    const cam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1)
    return { targets, mat, scene, cam }
  }, [size])
  const index = useRef(0)

  useEffect(
    () => () => {
      sim.targets.forEach((t) => t.dispose())
      sim.mat.dispose()
    },
    [sim],
  )

  const step = (input: StirInput) => {
    const read = sim.targets[index.current]
    const write = sim.targets[1 - index.current]
    const u = sim.mat.uniforms
    u.uPrev.value = read.texture
    u.uDt.value = Math.min(input.dt, 1 / 30)
    u.uSpin.value = input.spin
    ;(u.uPtr.value as THREE.Vector2).copy(input.ptr)
    ;(u.uPtrVel.value as THREE.Vector2).copy(input.ptrVel)
    u.uPtrOn.value = input.ptrOn
    u.uInject.value = input.inject
    u.uTime.value = input.time
    u.uReset.value = input.reset ? 1 : 0
    const prev = gl.getRenderTarget()
    gl.setRenderTarget(write)
    gl.render(sim.scene, sim.cam)
    gl.setRenderTarget(prev)
    index.current = 1 - index.current
  }

  return { step, texture: () => sim.targets[index.current].texture }
}
