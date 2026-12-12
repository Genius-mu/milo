'use client'

import { useEffect } from 'react'
import Lenis from 'lenis'
import 'lenis/dist/lenis.css'
import { SECTION_IDS, clamp01, scrollState, smooth } from '@/lib/scrollState'

/**
 * One loop drives the whole page:
 *  - Lenis smooth scroll
 *  - measures every section and writes progress into scrollState (read by the 3D)
 *  - writes CSS variables (--p, --pin) and data-step on each section, so the
 *    DOM can animate with plain CSS
 *  - picks the colour theme of the section in the middle of the screen
 *  - adds .is-in to sections as they arrive (text reveals)
 */
export default function ScrollEngine() {
  useEffect(() => {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const nav = navigator as Navigator & { deviceMemory?: number }
    scrollState.reducedMotion = reduced
    scrollState.lowPower = (nav.hardwareConcurrency ?? 8) <= 4 || (nav.deviceMemory ?? 8) <= 3

    // CSS rules that light up the active step (--on) and the steps already done (--done).
    const style = document.createElement('style')
    let css = ''
    for (let s = 0; s < 10; s++) {
      css += `[data-step="${s}"] [data-i="${s}"]{--on:1}`
      for (let i = 0; i <= s; i++) css += `[data-step="${s}"] [data-i="${i}"]{--done:1}`
    }
    style.textContent = css
    document.head.appendChild(style)

    const lenis = reduced ? null : new Lenis({ lerp: 0.11, smoothWheel: true, autoRaf: false, anchors: true })
    scrollState.lenis = lenis

    const els = SECTION_IDS.map((id) => document.getElementById(`s-${id}`))
    const lastStep: number[] = SECTION_IDS.map(() => -1)
    let lastTheme = ''
    let raf = 0

    const onPointer = (e: PointerEvent) => {
      scrollState.pointer.x = (e.clientX / window.innerWidth) * 2 - 1
      scrollState.pointer.y = -((e.clientY / window.innerHeight) * 2 - 1)
    }
    window.addEventListener('pointermove', onPointer, { passive: true })

    const tick = (time: number) => {
      lenis?.raf(time)
      const vh = window.innerHeight
      const centre = vh / 2
      let best = -1
      let bestW = 0

      els.forEach((el, idx) => {
        if (!el) return
        const id = SECTION_IDS[idx]
        const r = el.getBoundingClientRect()
        const st = scrollState.sections[id]

        st.p = clamp01((vh - r.top) / (vh + r.height))
        const travel = r.height - vh
        st.pin = travel > 10 ? clamp01(-r.top / travel) : st.p

        const dist = r.top > centre ? r.top - centre : r.bottom < centre ? centre - r.bottom : 0
        st.w = 1 - smooth(dist / (vh * 0.45))

        const steps = Number(el.dataset.steps || 0)
        if (steps > 0) {
          st.step = Math.min(steps - 1, Math.floor(st.pin * steps))
          if (st.step !== lastStep[idx]) {
            el.dataset.step = String(st.step)
            lastStep[idx] = st.step
          }
        }

        el.style.setProperty('--p', st.p.toFixed(4))
        el.style.setProperty('--pin', st.pin.toFixed(4))
        if (r.top < vh * 0.82 && !el.classList.contains('is-in')) el.classList.add('is-in')

        if (st.w > bestW) {
          bestW = st.w
          best = idx
        }
      })

      if (best >= 0) {
        const theme = els[best]?.dataset.theme || 'green'
        if (theme !== lastTheme) {
          document.documentElement.dataset.theme = theme
          lastTheme = theme
        }
      }

      const max = document.documentElement.scrollHeight - vh
      scrollState.progress = max > 0 ? clamp01(window.scrollY / max) : 0
      document.documentElement.style.setProperty('--page-p', scrollState.progress.toFixed(4))

      raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)

    return () => {
      cancelAnimationFrame(raf)
      window.removeEventListener('pointermove', onPointer)
      lenis?.destroy()
      scrollState.lenis = null
      style.remove()
    }
  }, [])

  return null
}
