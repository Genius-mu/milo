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
