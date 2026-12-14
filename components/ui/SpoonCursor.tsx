'use client'

import { useEffect, useRef } from 'react'
import { immersion } from '@/lib/immersion'

/**
 * A spoon instead of the arrow (mouse and trackpad only). It trails the pointer
 * a little, leans with the movement, grows over anything clickable, and dips
 * into stirring position while the camera hangs over the glass.
 */
export default function SpoonCursor() {
  const el = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const fine = window.matchMedia('(pointer: fine)').matches
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (!fine || reduced) return
    const root = document.documentElement
    root.classList.add('spoon-cursor')

    const target = { x: window.innerWidth / 2, y: window.innerHeight / 2 }
    const pos = { ...target }
    let lean = 0
    let raf = 0
    let visible = false

    const move = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse' && e.pointerType !== 'pen') return
      target.x = e.clientX
      target.y = e.clientY
      if (!visible && el.current) {
        el.current.style.opacity = '1'
        visible = true
      }
      const t = e.target as Element | null
      const clickable = !!t?.closest('a, button, [role="button"], [data-interactive]') || document.body.style.cursor === 'pointer'
      el.current?.classList.toggle('is-hover', clickable)
    }
    const leave = () => {
      if (el.current) el.current.style.opacity = '0'
      visible = false
    }
    const loop = () => {
      const dx = target.x - pos.x
      pos.x += dx * 0.35
      pos.y += (target.y - pos.y) * 0.35
      lean += (Math.max(-25, Math.min(25, dx * 0.6)) - lean) * 0.2
      const node = el.current
      if (node) {
        node.style.transform = `translate3d(${pos.x - 9}px, ${pos.y - 9}px, 0) rotate(${lean}deg)`
        node.classList.toggle('is-stir', immersion.stir > 0.3)
        // the 3D sets body.style.cursor on hover (pins, packs, the ball)
        if (document.body.style.cursor === 'pointer') node.classList.add('is-hover')
      }
      raf = requestAnimationFrame(loop)
    }
    window.addEventListener('pointermove', move, { passive: true })
    document.addEventListener('pointerleave', leave)
    raf = requestAnimationFrame(loop)
    return () => {
      cancelAnimationFrame(raf)
      window.removeEventListener('pointermove', move)
      document.removeEventListener('pointerleave', leave)
      root.classList.remove('spoon-cursor')
    }
  }, [])

  return (
    <div ref={el} className="spoon" style={{ opacity: 0 }} aria-hidden="true">
      <svg viewBox="0 0 44 44">
        <defs>
          <linearGradient id="spoon-metal" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#ffffff" />
            <stop offset="0.5" stopColor="#cfd5da" />
            <stop offset="1" stopColor="#8f989f" />
          </linearGradient>
        </defs>
        {/* the bowl is the hotspot, at the top-left */}
        <ellipse cx="11" cy="11" rx="7.5" ry="10" transform="rotate(-45 11 11)" fill="url(#spoon-metal)" stroke="#064a25" strokeWidth="1.6" />
        <ellipse cx="9.5" cy="9.5" rx="2.6" ry="4" transform="rotate(-45 9.5 9.5)" fill="#ffffff" opacity="0.7" />
        <path d="M16.5 16.5 L38 38" stroke="url(#spoon-metal)" strokeWidth="4" strokeLinecap="round" />
        <path d="M16.5 16.5 L38 38" stroke="#064a25" strokeWidth="1.2" strokeLinecap="round" opacity="0.5" />
        <circle cx="38.5" cy="38.5" r="3" fill="#f2b632" stroke="#064a25" strokeWidth="1.2" />
      </svg>
    </div>
  )
}
