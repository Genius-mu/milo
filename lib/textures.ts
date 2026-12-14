import * as THREE from 'three'

/**
 * All label art is drawn in code on a canvas, so the site ships with no image
 * files and no copy of Nestlé's real artwork. To use photos of real packs
 * (e.g. for the pitch), put them in /public/textures and load them with
 * useTexture in Tin.tsx / Packs.tsx instead.
 */

export const PALETTE = {
  green: '#0b7a3d',
  greenDeep: '#064a25',
  malt: '#f2b632',
  cocoa: '#3b2416',
  cream: '#f6efe2',
  milk: '#fbf6ec',
}

type Painter = (ctx: CanvasRenderingContext2D, w: number, h: number) => void

const cache = new Map<string, { tex: THREE.CanvasTexture; paint: () => void }>()
let fontsHooked = false

function hookFonts() {
  if (fontsHooked || typeof document === 'undefined') return
  fontsHooked = true
  // Re-draw every label once the display font has loaded.
  Promise.all([document.fonts.load('400 120px Anton'), document.fonts.ready]).then(() => {
    cache.forEach((c) => c.paint())
  })
}

function canvasTexture(key: string, w: number, h: number, painter: Painter) {
  const hit = cache.get(key)
  if (hit) return hit.tex
  const canvas = document.createElement('canvas')
  canvas.width = w
  canvas.height = h
  const ctx = canvas.getContext('2d')!
  const tex = new THREE.CanvasTexture(canvas)
  tex.colorSpace = THREE.SRGBColorSpace
  tex.anisotropy = 8
  const paint = () => {
    ctx.clearRect(0, 0, w, h)
    painter(ctx, w, h)
    tex.needsUpdate = true
  }
  paint()
  cache.set(key, { tex, paint })
  hookFonts()
  return tex
}

const DISPLAY = (px: number) => `400 ${px}px Anton, Impact, "Arial Black", sans-serif`
const BODY = (px: number, weight = 700) => `${weight} ${px}px "Inter Variable", Inter, Arial, sans-serif`

function streaks(ctx: CanvasRenderingContext2D, w: number, h: number, color: string, alpha = 0.18) {
  ctx.save()
  ctx.globalAlpha = alpha
  ctx.strokeStyle = color
  ctx.lineCap = 'round'
  for (let i = 0; i < 7; i++) {
    ctx.lineWidth = 6 + (i % 3) * 5
    const y = h * (0.12 + i * 0.11)
    ctx.beginPath()
    ctx.moveTo(w * 0.05 + i * 18, y + 40)
    ctx.lineTo(w * 0.45 + i * 30, y - 30)
    ctx.stroke()
  }
  ctx.restore()
}

/** Tin label for ONE half of the can (each half-shell shows a full label). */
export function tinLabel(variant: 'modern' | 'vintage' = 'modern') {
  return canvasTexture(`tin-${variant}`, 1024, 820, (ctx, w, h) => paintTin(ctx, w, h, variant === 'modern'))
}

/** Label that wraps a whole can (two labels side by side). */
export function tinWrapLabel() {
  return canvasTexture('tin-wrap', 2048, 820, (ctx, w, h) => {
    paintTin(ctx, w / 2, h, true)
    ctx.save()
    ctx.translate(w / 2, 0)
    paintTin(ctx, w / 2, h, true)
    ctx.restore()
  })
}

function paintTin(ctx: CanvasRenderingContext2D, w: number, h: number, modern: boolean) {
  {
    const g = ctx.createLinearGradient(0, 0, 0, h)
    if (modern) {
      g.addColorStop(0, '#0d8a45')
      g.addColorStop(1, PALETTE.greenDeep)
    } else {
      g.addColorStop(0, '#f3e6c8')
      g.addColorStop(1, '#e2cfa3')
    }
    ctx.fillStyle = g
    ctx.fillRect(0, 0, w, h)

    streaks(ctx, w, h, modern ? '#ffffff' : '#7a4a2a', modern ? 0.1 : 0.12)

    // Malt-gold energy band
    ctx.save()
    ctx.fillStyle = modern ? PALETTE.malt : '#b5562d'
    ctx.beginPath()
    ctx.moveTo(0, h * 0.74)
    ctx.bezierCurveTo(w * 0.35, h * 0.62, w * 0.65, h * 0.86, w, h * 0.7)
    ctx.lineTo(w, h * 0.8)
    ctx.bezierCurveTo(w * 0.65, h * 0.96, w * 0.35, h * 0.72, 0, h * 0.84)
    ctx.closePath()
    ctx.fill()
    ctx.restore()

    // Wordmark (plain display font, not Nestlé's logo)
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    ctx.font = DISPLAY(300)
    ctx.lineJoin = 'round'
    ctx.lineWidth = 22
    ctx.strokeStyle = modern ? PALETTE.greenDeep : '#5a3420'
    ctx.strokeText('MILO', w / 2, h * 0.42)
    ctx.fillStyle = modern ? '#ffffff' : '#fff7e6'
    ctx.fillText('MILO', w / 2, h * 0.42)

    ctx.font = BODY(40, 800)
    ctx.fillStyle = modern ? PALETTE.malt : '#5a3420'
    ctx.fillText(modern ? 'CHOCOLATE MALT DRINK' : 'THE FOOD DRINK · 1934', w / 2, h * 0.14)

    ctx.font = BODY(26, 700)
    ctx.fillStyle = modern ? 'rgba(255,255,255,0.75)' : 'rgba(90,52,32,0.8)'
    ctx.fillText('CONCEPT', w / 2, h * 0.94)
  }
}

/** Generic pack face: wordmark + pack name. */
export function packLabel(name: string, opts: { bg?: string; bg2?: string; fg?: string; accent?: string; w?: number; h?: number } = {}) {
  const { bg = '#0d8a45', bg2 = PALETTE.greenDeep, fg = '#ffffff', accent = PALETTE.malt, w = 512, h = 640 } = opts
  return canvasTexture(`pack-${name}-${bg}-${w}x${h}`, w, h, (ctx) => {
    const g = ctx.createLinearGradient(0, 0, w * 0.4, h)
    g.addColorStop(0, bg)
    g.addColorStop(1, bg2)
    ctx.fillStyle = g
    ctx.fillRect(0, 0, w, h)
    streaks(ctx, w, h, '#ffffff', 0.08)
    ctx.fillStyle = accent
    ctx.beginPath()
    ctx.moveTo(0, h * 0.7)
    ctx.quadraticCurveTo(w * 0.5, h * 0.6, w, h * 0.72)
    ctx.lineTo(w, h * 0.8)
    ctx.quadraticCurveTo(w * 0.5, h * 0.7, 0, h * 0.8)
    ctx.closePath()
    ctx.fill()
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    const size = Math.min(w * 0.36, h * 0.24)
    ctx.font = DISPLAY(size)
    ctx.lineWidth = size * 0.07
    ctx.strokeStyle = PALETTE.greenDeep
    ctx.strokeText('MILO', w / 2, h * 0.38)
    ctx.fillStyle = fg
    ctx.fillText('MILO', w / 2, h * 0.38)
    ctx.font = BODY(Math.max(18, w * 0.065), 800)
    ctx.fillStyle = fg
    const label = name.toUpperCase()
    ctx.fillText(label.length > 18 ? label.slice(0, 18) : label, w / 2, h * 0.9)
  })
}

/** Orange ball with seams for the Champions scene. */
export function ballTexture() {
  return canvasTexture('ball', 1024, 512, (ctx, w, h) => {
    ctx.fillStyle = '#e8752a'
    ctx.fillRect(0, 0, w, h)
    // pebble grain
    for (let i = 0; i < 2500; i++) {
      ctx.fillStyle = `rgba(0,0,0,${Math.random() * 0.08})`
      ctx.fillRect(Math.random() * w, Math.random() * h, 2, 2)
    }
    ctx.strokeStyle = '#2a160b'
    ctx.lineWidth = 10
    ctx.beginPath()
    ctx.moveTo(0, h / 2)
    ctx.lineTo(w, h / 2)
    ctx.moveTo(w / 2, 0)
    ctx.lineTo(w / 2, h)
    ctx.moveTo(0, 0)
    ctx.lineTo(0, h)
    ctx.stroke()
    ctx.beginPath()
    ctx.ellipse(w / 4, h / 2, w * 0.12, h * 0.5, 0, 0, Math.PI * 2)
    ctx.ellipse((w * 3) / 4, h / 2, w * 0.12, h * 0.5, 0, 0, Math.PI * 2)
    ctx.stroke()
  })
}

/** Striped paper straw. */
export function strawTexture() {
  return canvasTexture('straw', 256, 1024, (ctx, w, h) => {
    ctx.fillStyle = PALETTE.cream
    ctx.fillRect(0, 0, w, h)
    ctx.fillStyle = PALETTE.green
    for (let y = -w; y < h; y += 90) {
      ctx.beginPath()
      ctx.moveTo(0, y)
      ctx.lineTo(w, y + w * 0.6)
      ctx.lineTo(w, y + w * 0.6 + 34)
      ctx.lineTo(0, y + 34)
      ctx.closePath()
      ctx.fill()
    }
  })
}

// ---------------------------------------------------------------------------
// Sports pictograms (generic stick athletes, like stadium signage) for the tin.

type Pose = { head: [number, number]; lines: [number, number][][]; ball?: [number, number, number] }

const POSES: Record<'run' | 'jump' | 'kick', Pose> = {
  run: {
    head: [0.06, -0.8],
    lines: [
      [[0.02, -0.64], [-0.04, -0.16]],
      [[0.0, -0.56], [0.24, -0.44], [0.36, -0.62]],
      [[0.0, -0.56], [-0.22, -0.4], [-0.34, -0.22]],
      [[-0.04, -0.16], [0.26, 0.08], [0.2, 0.46]],
      [[-0.04, -0.16], [-0.2, 0.16], [-0.46, 0.3]],
    ],
  },
  jump: {
    head: [0.0, -0.78],
    lines: [
      [[0.0, -0.62], [0.02, -0.14]],
      [[0.0, -0.56], [0.14, -0.82], [0.2, -1.04]],
      [[0.0, -0.56], [-0.22, -0.46], [-0.3, -0.62]],
      [[0.02, -0.14], [0.2, 0.12], [0.06, 0.4]],
      [[0.02, -0.14], [-0.16, 0.14], [-0.1, 0.44]],
    ],
    ball: [0.24, -1.18, 0.13],
  },
  kick: {
    head: [-0.06, -0.8],
    lines: [
      [[-0.04, -0.64], [0.0, -0.16]],
      [[-0.02, -0.56], [-0.28, -0.5], [-0.42, -0.66]],
      [[-0.02, -0.56], [0.22, -0.48], [0.36, -0.34]],
      [[0.0, -0.16], [-0.06, 0.16], [-0.12, 0.46]],
      [[0.0, -0.16], [0.3, -0.02], [0.52, -0.16]],
    ],
    ball: [0.66, -0.08, 0.12],
  },
}

export function pictogram(ctx: CanvasRenderingContext2D, kind: keyof typeof POSES, x: number, y: number, size: number, color: string) {
  const p = POSES[kind]
  ctx.save()
  ctx.translate(x, y)
  ctx.scale(size, size)
  ctx.strokeStyle = color
  ctx.fillStyle = color
  ctx.lineCap = 'round'
  ctx.lineJoin = 'round'
  ctx.lineWidth = 0.13
  for (const line of p.lines) {
    ctx.beginPath()
    line.forEach(([px, py], i) => (i ? ctx.lineTo(px, py) : ctx.moveTo(px, py)))
    ctx.stroke()
  }
  ctx.beginPath()
  ctx.arc(p.head[0], p.head[1], 0.13, 0, Math.PI * 2)
  ctx.fill()
  if (p.ball) {
    ctx.beginPath()
    ctx.arc(p.ball[0], p.ball[1], p.ball[2], 0, Math.PI * 2)
    ctx.fill()
  }
  ctx.restore()
}

/**
 * The tin's label, wrapping the whole can: wordmark on the front,
 * three athletes on the back, energy streaks running around.
 */
export function tinFullLabel(variant: 'modern' | 'vintage' = 'modern') {
  return canvasTexture(`tin-full-${variant}`, 2048, 860, (ctx, w, h) => {
    const modern = variant === 'modern'
    const g = ctx.createLinearGradient(0, 0, 0, h)
    if (modern) {
      g.addColorStop(0, '#0e8e47')
      g.addColorStop(0.55, '#0a7139')
      g.addColorStop(1, '#053c1e')
    } else {
      g.addColorStop(0, '#f3e6c8')
      g.addColorStop(1, '#ddc79a')
    }
    ctx.fillStyle = g
    ctx.fillRect(0, 0, w, h)

    // speed streaks all the way round
    ctx.save()
    ctx.globalAlpha = modern ? 0.09 : 0.1
    ctx.strokeStyle = modern ? '#ffffff' : '#7a4a2a'
    ctx.lineCap = 'round'
    for (let i = 0; i < 26; i++) {
      const y = h * (0.08 + ((i * 37) % 100) / 115)
      const x = ((i * 211) % w)
      ctx.lineWidth = 4 + (i % 4) * 4
      ctx.beginPath()
      ctx.moveTo(x, y)
      ctx.lineTo(x + 180 + (i % 5) * 60, y - 26)
      ctx.stroke()
    }
    ctx.restore()

    // energy band (malt gold), a wave running round the can
    ctx.fillStyle = modern ? PALETTE.malt : '#b5562d'
    ctx.beginPath()
    for (let x = 0; x <= w; x += 8) {
      const y = h * 0.76 + Math.sin((x / w) * Math.PI * 4) * h * 0.05
      if (x === 0) ctx.moveTo(x, y)
      else ctx.lineTo(x, y)
    }
    for (let x = w; x >= 0; x -= 8) ctx.lineTo(x, h * 0.86 + Math.sin((x / w) * Math.PI * 4 + 0.6) * h * 0.04)
    ctx.closePath()
    ctx.fill()

    // front: wordmark
    const fx = w * 0.25
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    ctx.font = DISPLAY(330)
    ctx.lineJoin = 'round'
    ctx.lineWidth = 26
    ctx.strokeStyle = modern ? '#053c1e' : '#5a3420'
    ctx.strokeText('MILO', fx, h * 0.43)
    ctx.fillStyle = modern ? '#ffffff' : '#fff7e6'
    ctx.fillText('MILO', fx, h * 0.43)
    ctx.font = BODY(42, 800)
    ctx.fillStyle = modern ? PALETTE.malt : '#5a3420'
    ctx.fillText(modern ? 'CHOCOLATE MALT DRINK' : 'THE FOOD DRINK · 1934', fx, h * 0.13)

    // back: three athletes
    const bx = w * 0.75
    const col = modern ? 'rgba(255,255,255,0.92)' : '#5a3420'
    pictogram(ctx, 'run', bx - 260, h * 0.52, 210, col)
    pictogram(ctx, 'jump', bx, h * 0.56, 210, col)
    pictogram(ctx, 'kick', bx + 240, h * 0.52, 210, col)
    ctx.font = BODY(40, 800)
    ctx.fillStyle = modern ? PALETTE.malt : '#5a3420'
    ctx.fillText(modern ? 'ENERGY TO GO FURTHER' : 'BUILDS STRONG CHAMPIONS', bx, h * 0.13)

    ctx.font = BODY(24, 700)
    ctx.fillStyle = modern ? 'rgba(255,255,255,0.7)' : 'rgba(90,52,32,0.8)'
    ctx.fillText('CONCEPT', fx, h * 0.95)
  })
}

/** Brushed aluminium for the lid and base (circular brushing). */
export function brushedMetal() {
  return canvasTexture('brushed', 512, 512, (ctx, w, h) => {
    ctx.fillStyle = '#b9bec2'
    ctx.fillRect(0, 0, w, h)
    for (let i = 0; i < 900; i++) {
      const r = ((i * 7919) % 1000) / 1000
      const radius = r * w * 0.5
      const shade = 150 + Math.floor(((i * 104729) % 100) * 0.9)
      ctx.strokeStyle = `rgba(${shade},${shade + 4},${shade + 8},0.35)`
      ctx.lineWidth = 1
      ctx.beginPath()
      const start = ((i * 31) % 360) * (Math.PI / 180)
      ctx.arc(w / 2, h / 2, radius, start, start + 0.6 + (i % 5) * 0.4)
      ctx.stroke()
    }
  })
}

/** A small pill-shaped name tag (for the Activ-Go orbs). */
export function tagTexture(text: string, accent: string) {
  return canvasTexture(`tag-${text}-${accent}`, 384, 128, (ctx, w, h) => {
    ctx.font = BODY(54, 800)
    const tw = Math.min(w - 20, ctx.measureText(text).width + 70)
    const x = (w - tw) / 2
    ctx.fillStyle = 'rgba(20, 10, 4, 0.62)'
    ctx.strokeStyle = accent
    ctx.lineWidth = 4
    ctx.beginPath()
    ctx.roundRect(x, 18, tw, h - 36, (h - 36) / 2)
    ctx.fill()
    ctx.stroke()
    ctx.fillStyle = '#ffffff'
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    ctx.fillText(text, w / 2, h / 2 + 2)
  })
}
