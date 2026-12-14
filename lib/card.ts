/**
 * "My Milo" share card (1080 × 1350, portrait for Instagram / WhatsApp status),
 * drawn on a canvas from the visitor's choices.
 */
export type CardInput = {
  title: string
  hot: boolean
  spoons: number
  spoonsLabel: string
  tempLabel: string
  crunchLabel: string
  crunchTitle: string
  crunch: number
  credit: string
}

const W = 1080
const H = 1350

function mix(a: [number, number, number], b: [number, number, number], k: number) {
  return `rgb(${a.map((v, i) => Math.round(v + (b[i] - v) * k)).join(',')})`
}

export async function drawCard(c: CardInput): Promise<HTMLCanvasElement> {
  try {
    await Promise.all([document.fonts.load('400 120px Anton'), document.fonts.ready])
  } catch {
    /* draw with fallback fonts */
  }
  const canvas = document.createElement('canvas')
  canvas.width = W
  canvas.height = H
  const ctx = canvas.getContext('2d')!

  const bg = ctx.createLinearGradient(0, 0, 0, H)
  bg.addColorStop(0, '#0b7a3d')
  bg.addColorStop(1, '#043018')
  ctx.fillStyle = bg
  ctx.fillRect(0, 0, W, H)
  const glow = ctx.createRadialGradient(W / 2, 640, 40, W / 2, 640, 520)
  glow.addColorStop(0, 'rgba(242,182,50,0.35)')
  glow.addColorStop(1, 'rgba(242,182,50,0)')
  ctx.fillStyle = glow
  ctx.fillRect(0, 0, W, H)
  // malt dust
  for (let i = 0; i < 160; i++) {
    const x = (Math.sin(i * 12.9898) * 43758.5453) % 1
    const y = (Math.sin(i * 78.233) * 12345.678) % 1
    ctx.fillStyle = `rgba(242,182,50,${0.25 + (i % 5) * 0.08})`
    ctx.beginPath()
    ctx.arc(Math.abs(x) * W, Math.abs(y) * H, 2 + (i % 4), 0, Math.PI * 2)
    ctx.fill()
  }

  ctx.textAlign = 'center'
  ctx.fillStyle = '#f2b632'
  ctx.font = '800 34px "Inter Variable", Inter, Arial, sans-serif'
  ctx.fillText('MILO', W / 2, 110)
  ctx.fillStyle = '#ffffff'
  ctx.font = '400 150px Anton, Impact, sans-serif'
  ctx.fillText(c.title.toUpperCase(), W / 2, 260)

  // the cup
  const cx = W / 2
  const top = 470
  const bottom = 900
  const drink = mix([239, 226, 207], [74, 40, 20], 0.15 + ((c.spoons - 1) / 5) * 0.75)
  if (c.hot) {
    ctx.fillStyle = '#fbf6ec'
    ctx.beginPath()
    ctx.moveTo(cx - 230, top)
    ctx.lineTo(cx + 230, top)
    ctx.lineTo(cx + 200, bottom)
    ctx.quadraticCurveTo(cx, bottom + 40, cx - 200, bottom)
    ctx.closePath()
    ctx.fill()
    ctx.lineWidth = 46
    ctx.strokeStyle = '#fbf6ec'
    ctx.beginPath()
    ctx.arc(cx + 250, top + 190, 95, -Math.PI / 2, Math.PI / 2)
    ctx.stroke()
    ctx.fillStyle = '#0b7a3d'
    ctx.fillRect(cx - 222, top + 230, 438, 34)
    ctx.fillStyle = drink
    ctx.beginPath()
    ctx.ellipse(cx, top + 6, 215, 40, 0, 0, Math.PI * 2)
    ctx.fill()
    // steam
    ctx.strokeStyle = 'rgba(255,255,255,0.55)'
    ctx.lineWidth = 14
    ctx.lineCap = 'round'
    for (let i = -1; i <= 1; i++) {
      ctx.beginPath()
      ctx.moveTo(cx + i * 90, top - 40)
      ctx.bezierCurveTo(cx + i * 90 - 40, top - 110, cx + i * 90 + 40, top - 150, cx + i * 90, top - 220)
      ctx.stroke()
    }
  } else {
    ctx.fillStyle = drink
    ctx.beginPath()
    ctx.moveTo(cx - 200, top + 40)
    ctx.lineTo(cx + 200, top + 40)
    ctx.lineTo(cx + 170, bottom)
    ctx.lineTo(cx - 170, bottom)
    ctx.closePath()
    ctx.fill()
    ctx.strokeStyle = 'rgba(255,255,255,0.75)'
    ctx.lineWidth = 10
    ctx.beginPath()
    ctx.moveTo(cx - 215, top - 20)
    ctx.lineTo(cx - 180, bottom + 8)
    ctx.lineTo(cx + 180, bottom + 8)
    ctx.lineTo(cx + 215, top - 20)
    ctx.stroke()
    ctx.fillStyle = 'rgba(232,246,255,0.75)'
    ;[-110, 20, 120].forEach((dx, i) => {
      ctx.save()
      ctx.translate(cx + dx, top + 60 + (i % 2) * 30)
      ctx.rotate(0.3 * (i - 1))
      ctx.fillRect(-48, -48, 96, 96)
      ctx.restore()
    })
  }
  // crunchy top
  if (c.crunch > 0) {
    const hh = c.crunch === 2 ? 150 : 80
    ctx.fillStyle = '#6b4026'
    ctx.beginPath()
    ctx.moveTo(cx - 190, top + 10)
    ctx.quadraticCurveTo(cx, top - hh * 2, cx + 190, top + 10)
    ctx.closePath()
    ctx.fill()
    ctx.fillStyle = '#8a5634'
    for (let i = 0; i < 40; i++) {
      const a = (i / 40) * Math.PI
      ctx.beginPath()
      ctx.arc(cx - Math.cos(a) * 150, top - Math.sin(a) * hh * 0.7, 8 + (i % 3) * 3, 0, Math.PI * 2)
      ctx.fill()
    }
  }

  // the recipe
  ctx.fillStyle = '#ffffff'
  ctx.font = '400 92px Anton, Impact, sans-serif'
  ctx.fillText(`${c.spoons} ${c.spoonsLabel.toUpperCase()}`, W / 2, 1060)
  ctx.font = '800 46px "Inter Variable", Inter, Arial, sans-serif'
  ctx.fillStyle = '#f2b632'
  ctx.fillText(`${c.tempLabel}  ·  ${c.crunchTitle}: ${c.crunchLabel}`, W / 2, 1140)

  ctx.font = '600 24px "Inter Variable", Inter, Arial, sans-serif'
  ctx.fillStyle = 'rgba(255,255,255,0.6)'
  ctx.fillText(c.credit, W / 2, H - 60)
  return canvas
}

export function canvasToFile(canvas: HTMLCanvasElement, name: string): Promise<File | null> {
  return new Promise((resolve) => canvas.toBlob((b) => resolve(b ? new File([b], name, { type: 'image/png' }) : null), 'image/png'))
}
