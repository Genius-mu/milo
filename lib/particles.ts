import * as THREE from 'three'

/**
 * GPU particles. Every grain is a point sprite shaded like a tiny lit object,
 * and all motion happens in the vertex shader, so thousands cost almost nothing.
 *
 * shapes: 0 = malt granule (rough, lit), 1 = milk droplet (glossy sphere),
 *         2 = cocoa flake (thin rotated sliver), 3 = bubble (ring), 4 = soft bokeh dot
 */
export const SHAPE = { granule: 0, droplet: 1, flake: 2, bubble: 3, bokeh: 4 } as const

const common = /* glsl */ `
float hash1(float n) { return fract(sin(n) * 43758.5453); }
`

const fragment = /* glsl */ `
uniform vec3 uColor;
uniform float uOpacity;
uniform float uShape;
uniform float uBright;
varying float vSeed;
varying float vAlpha;
${common}

void main() {
  vec2 c = gl_PointCoord * 2.0 - 1.0;
  float alpha = 1.0;
  vec3 col = uColor;
  float s = uShape;

  if (s < 0.5) {
    // granule: lumpy disc, lit from the top-left
    float ang = atan(c.y, c.x);
    float r = 0.78 + 0.16 * sin(ang * 3.0 + vSeed * 20.0) + 0.08 * sin(ang * 7.0 + vSeed * 9.0);
    float d = length(c);
    if (d > r) discard;
    vec3 n = normalize(vec3(c, sqrt(max(0.0, 1.0 - d * d / (r * r)))));
    float light = clamp(dot(n, normalize(vec3(-0.5, 0.7, 0.6))), 0.0, 1.0);
    col *= 0.45 + 0.75 * light;
    col += pow(light, 12.0) * 0.25;
  } else if (s < 1.5) {
    // droplet: glossy sphere with a hot highlight
    float d = length(c);
    if (d > 1.0) discard;
    vec3 n = normalize(vec3(c, sqrt(1.0 - d * d)));
    float light = clamp(dot(n, normalize(vec3(-0.4, 0.6, 0.7))), 0.0, 1.0);
    col *= 0.62 + 0.45 * light;
    col += pow(light, 40.0) * 1.4;
    alpha = smoothstep(1.0, 0.85, d);
  } else if (s < 2.5) {
    // flake: rotated sliver
    float a = vSeed * 6.2831;
    vec2 q = mat2(cos(a), -sin(a), sin(a), cos(a)) * c;
    float e = length(q / vec2(1.0, 0.34));
    if (e > 1.0) discard;
    col *= 0.75 + 0.5 * (0.5 + 0.5 * q.y);
    alpha = smoothstep(1.0, 0.8, e);
  } else if (s < 3.5) {
    // bubble ring
    float d = length(c);
    alpha = smoothstep(1.0, 0.85, d) * smoothstep(0.55, 0.85, d);
    alpha += smoothstep(0.35, 0.0, length(c - vec2(-0.35, 0.35))) * 0.8;
    if (alpha < 0.01) discard;
  } else {
    // bokeh: soft out-of-focus dot
    float d = length(c);
    alpha = smoothstep(1.0, 0.3, d) * 0.5;
    if (alpha < 0.01) discard;
  }
  gl_FragColor = vec4(col * uBright, alpha * uOpacity * vAlpha);
  #include <colorspace_fragment>
}
`

/** Points that drift (and optionally rise and wrap) inside a box. */
const driftVertex = /* glsl */ `
attribute vec4 aSeed; // phase, speed, size, spare
uniform float uTime;
uniform float uSize;
uniform float uScale;
uniform vec3 uBox;
uniform float uRise;
uniform float uWander;
uniform vec3 uGather;      // point everything is pulled towards (local space)
uniform float uGatherAmt;  // 0 → 1
varying float vSeed;
varying float vAlpha;

void main() {
  vSeed = aSeed.x;
  vec3 p = position;
  float t = uTime * aSeed.y;
  p.x += sin(t + aSeed.x * 31.0) * uWander;
  p.z += cos(t * 0.8 + aSeed.x * 17.0) * uWander;
  p.y += sin(t * 0.6 + aSeed.x * 11.0) * uWander * 0.6;
  // rising (bubbles), wrapped inside the box
  p.y = mod(p.y + uTime * uRise * (0.5 + aSeed.y) + uBox.y, uBox.y * 2.0) - uBox.y;
  p = mix(p, uGather + (p - uGather) * 0.08, uGatherAmt * (0.6 + 0.4 * aSeed.x));
  vec4 mv = modelViewMatrix * vec4(p, 1.0);
  gl_Position = projectionMatrix * mv;
  float edge = 1.0 - smoothstep(0.75, 1.0, abs(p.y) / uBox.y);
  vAlpha = edge;
  gl_PointSize = uSize * aSeed.z * uScale / -mv.z;
}
`

/** Points falling from uFrom to uTo along a curve (the powder stream). */
const streamVertex = /* glsl */ `
attribute vec4 aSeed; // phase, offset x, offset z, gate
uniform float uTime;
uniform float uSize;
uniform float uScale;
uniform vec3 uFrom;
uniform vec3 uTo;
uniform float uFlow;
varying float vSeed;
varying float vAlpha;

void main() {
  vSeed = aSeed.x;
  float k = fract(uTime * 0.85 + aSeed.x);
  vec3 p;
  p.x = mix(uFrom.x, uTo.x + aSeed.y * 0.5, k) + aSeed.y * (1.0 - k) * 0.4;
  p.y = mix(uFrom.y, uTo.y, k * k);
  p.z = mix(uFrom.z, uTo.z + aSeed.z * 0.5, k);
  // a little turbulence as it falls
  p.x += sin(k * 9.0 + aSeed.x * 40.0) * 0.02 * k;
  float on = step(aSeed.w, uFlow);
  vec4 mv = modelViewMatrix * vec4(p, 1.0);
  gl_Position = projectionMatrix * mv;
  vAlpha = on;
  gl_PointSize = on * uSize * (0.6 + aSeed.w * 0.9) * uScale / -mv.z;
}
`

type Opts = { color: string; size: number; shape: number; opacity?: number; bright?: number; additive?: boolean }

function base(vertexShader: string, o: Opts, extra: Record<string, THREE.IUniform>) {
  return new THREE.ShaderMaterial({
    vertexShader,
    fragmentShader: fragment,
    transparent: true,
    depthWrite: false,
    toneMapped: false,
    blending: o.additive ? THREE.AdditiveBlending : THREE.NormalBlending,
    uniforms: {
      uColor: { value: new THREE.Color(o.color) },
      uOpacity: { value: o.opacity ?? 1 },
      uBright: { value: o.bright ?? 1 },
      uShape: { value: o.shape },
      uSize: { value: o.size },
      // pixels per world unit at distance 1 (set every frame with pointScale)
      uScale: { value: 1000 },
      uTime: { value: 0 },
      ...extra,
    },
  })
}

export function driftMaterial(o: Opts & { box: [number, number, number]; rise?: number; wander?: number }) {
  return base(driftVertex, o, {
    uBox: { value: new THREE.Vector3(...o.box) },
    uRise: { value: o.rise ?? 0 },
    uWander: { value: o.wander ?? 0.3 },
    uGather: { value: new THREE.Vector3() },
    uGatherAmt: { value: 0 },
  })
}

export function streamMaterial(o: Opts) {
  return base(streamVertex, o, {
    uFrom: { value: new THREE.Vector3() },
    uTo: { value: new THREE.Vector3() },
    uFlow: { value: 0 },
  })
}

const rnd = (n: number) => {
  const x = Math.sin(n * 127.1 + 311.7) * 43758.5453
  return x - Math.floor(x)
}

/** A cloud of points spread through a box, with per-point seeds. */
export function cloudGeometry(count: number, box: [number, number, number], seed = 1, sizeRange: [number, number] = [0.6, 1.4]) {
  const pos = new Float32Array(count * 3)
  const seeds = new Float32Array(count * 4)
  for (let i = 0; i < count; i++) {
    const s = seed * 1000 + i * 7
    pos[i * 3] = (rnd(s) * 2 - 1) * box[0]
    pos[i * 3 + 1] = (rnd(s + 1) * 2 - 1) * box[1]
    pos[i * 3 + 2] = (rnd(s + 2) * 2 - 1) * box[2]
    seeds[i * 4] = rnd(s + 3)
    seeds[i * 4 + 1] = 0.3 + rnd(s + 4) * 0.7
    seeds[i * 4 + 2] = sizeRange[0] + rnd(s + 5) * (sizeRange[1] - sizeRange[0])
    seeds[i * 4 + 3] = rnd(s + 6)
  }
  const g = new THREE.BufferGeometry()
  g.setAttribute('position', new THREE.BufferAttribute(pos, 3))
  g.setAttribute('aSeed', new THREE.BufferAttribute(seeds, 4))
  g.boundingSphere = new THREE.Sphere(new THREE.Vector3(), Math.hypot(...box) * 2)
  return g
}

/** Seeds for the powder stream (positions are computed in the shader). */
export function streamGeometry(count: number) {
  const pos = new Float32Array(count * 3)
  const seeds = new Float32Array(count * 4)
  for (let i = 0; i < count; i++) {
    seeds[i * 4] = rnd(i * 5)
    seeds[i * 4 + 1] = (rnd(i * 5 + 1) - 0.5) * 0.14
    seeds[i * 4 + 2] = (rnd(i * 5 + 2) - 0.5) * 0.14
    seeds[i * 4 + 3] = rnd(i * 5 + 3)
  }
  const g = new THREE.BufferGeometry()
  g.setAttribute('position', new THREE.BufferAttribute(pos, 3))
  g.setAttribute('aSeed', new THREE.BufferAttribute(seeds, 4))
  g.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 100)
  return g
}

/** Pixels per world unit at distance 1, for point sizes that match the 3D. */
export function pointScale(size: { height: number }, dpr: number, fov = 35) {
  return (size.height * dpr) / (2 * Math.tan(((fov / 2) * Math.PI) / 180))
}
