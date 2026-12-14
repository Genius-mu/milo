/**
 * Sound design, synthesised live with Web Audio (no files to download).
 * Off by default; the nav toggle turns it on (which is also the user gesture
 * browsers need before audio can play). Phones also get a tiny vibration on
 * the big moments while sound is on.
 */

let ctx: AudioContext | null = null
let master: GainNode | null = null
let noise: AudioBuffer | null = null
let enabled = false
const listeners = new Set<(on: boolean) => void>()

export function isSoundOn() {
  return enabled
}

export function onSoundChange(fn: (on: boolean) => void) {
  listeners.add(fn)
  return () => {
    listeners.delete(fn)
  }
}

export function setSound(on: boolean) {
  enabled = on
  try {
    localStorage.setItem('milo-sound', on ? '1' : '0')
  } catch {
    /* storage unavailable */
  }
  if (on) {
    if (!ctx) {
      const AC = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext
      ctx = new AC()
      master = ctx.createGain()
      master.gain.value = 0.55
      master.connect(ctx.destination)
      noise = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate)
      const data = noise.getChannelData(0)
      for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1
    }
    ctx.resume()
    sfx.pop()
  }
  listeners.forEach((fn) => fn(on))
}

export function buzz(ms: number | number[]) {
  if (enabled) navigator.vibrate?.(ms)
}

function ready() {
  return enabled && ctx && master && noise ? { ctx, out: master, noise } : null
}

function env(g: GainNode, t: number, peak: number, attack: number, decay: number) {
  g.gain.setValueAtTime(0.0001, t)
  g.gain.exponentialRampToValueAtTime(peak, t + attack)
  g.gain.exponentialRampToValueAtTime(0.0001, t + attack + decay)
}

function tone(freq: number, opts: { type?: OscillatorType; peak?: number; attack?: number; decay?: number; to?: number; delay?: number } = {}) {
  const a = ready()
  if (!a) return
  const t = a.ctx.currentTime + (opts.delay ?? 0)
  const o = a.ctx.createOscillator()
  const g = a.ctx.createGain()
  o.type = opts.type ?? 'sine'
  o.frequency.setValueAtTime(freq, t)
  if (opts.to) o.frequency.exponentialRampToValueAtTime(opts.to, t + (opts.attack ?? 0.005) + (opts.decay ?? 0.3))
  env(g, t, opts.peak ?? 0.2, opts.attack ?? 0.005, opts.decay ?? 0.3)
  o.connect(g).connect(a.out)
  o.start(t)
  o.stop(t + (opts.attack ?? 0.005) + (opts.decay ?? 0.3) + 0.05)
}

function hiss(opts: { type: BiquadFilterType; freq: number; to?: number; q?: number; peak?: number; attack?: number; hold?: number; decay?: number; delay?: number }) {
  const a = ready()
  if (!a) return
  const t = a.ctx.currentTime + (opts.delay ?? 0)
  const src = a.ctx.createBufferSource()
  src.buffer = a.noise
  src.loop = true
  const f = a.ctx.createBiquadFilter()
  f.type = opts.type
  f.Q.value = opts.q ?? 0.8
  f.frequency.setValueAtTime(opts.freq, t)
  const attack = opts.attack ?? 0.05
  const hold = opts.hold ?? 0
  const decay = opts.decay ?? 0.3
  if (opts.to) f.frequency.exponentialRampToValueAtTime(opts.to, t + attack + hold + decay)
  const g = a.ctx.createGain()
  g.gain.setValueAtTime(0.0001, t)
  g.gain.exponentialRampToValueAtTime(opts.peak ?? 0.2, t + attack)
  g.gain.setValueAtTime(opts.peak ?? 0.2, t + attack + hold)
  g.gain.exponentialRampToValueAtTime(0.0001, t + attack + hold + decay)
  src.connect(f).connect(g).connect(a.out)
  src.start(t, Math.random())
  src.stop(t + attack + hold + decay + 0.05)
}

// Pentatonic steps for the Activ-Go chimes, so any order sounds musical.
const PENTA = [0, 2, 4, 7, 9, 12, 14, 16, 19, 21, 24, 26]

export const sfx = {
  /** tin lid popping off */
  pop() {
    tone(240, { to: 70, peak: 0.35, decay: 0.14 })
    hiss({ type: 'highpass', freq: 2500, peak: 0.12, attack: 0.002, decay: 0.05 })
  },
  /** powder pouring into milk */
  pour(seconds = 1.6) {
    hiss({ type: 'bandpass', freq: 900, to: 1500, q: 0.7, peak: 0.16, attack: 0.15, hold: seconds, decay: 0.4 })
    hiss({ type: 'highpass', freq: 4000, peak: 0.04, attack: 0.2, hold: seconds, decay: 0.3 })
  },
  /** spoon touching the cup */
  clink(pitch = 1) {
    tone(2600 * pitch, { peak: 0.12, decay: 0.35 })
    tone(3950 * pitch, { peak: 0.06, decay: 0.22 })
  },
  /** ice cubes knocking */
  ice() {
    tone(1750, { peak: 0.1, decay: 0.2, type: 'triangle' })
    tone(2350, { peak: 0.08, decay: 0.18, type: 'triangle', delay: 0.07 })
  },
  /** crunchy powder */
  crunch() {
    for (let i = 0; i < 7; i++) hiss({ type: 'highpass', freq: 1400 + Math.random() * 1500, peak: 0.12, attack: 0.003, decay: 0.03 + Math.random() * 0.03, delay: i * 0.035 + Math.random() * 0.02 })
  },
  /** ball through the net */
  swish() {
    hiss({ type: 'bandpass', freq: 3200, to: 700, q: 1.2, peak: 0.22, attack: 0.03, decay: 0.38 })
  },
  /** diving into (or out of) the drink */
  gloop() {
    tone(190, { to: 55, peak: 0.3, decay: 0.45 })
    for (let i = 0; i < 6; i++) tone(380 + Math.random() * 500, { to: 900 + Math.random() * 600, peak: 0.05, decay: 0.08, delay: 0.15 + i * 0.07 })
  },
  /** one vitamin or mineral lighting up */
  chime(i: number) {
    const f = 523.25 * Math.pow(2, PENTA[i % PENTA.length] / 12)
    tone(f, { peak: 0.1, decay: 1.1 })
    tone(f * 2, { peak: 0.03, decay: 0.6, type: 'triangle' })
  },
  /** the globe turning */
  whoosh() {
    hiss({ type: 'lowpass', freq: 350, to: 1600, peak: 0.12, attack: 0.2, decay: 0.45 })
  },
}
