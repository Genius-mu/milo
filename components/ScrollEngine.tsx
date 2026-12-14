'use client'

import { useEffect } from 'react'
import Lenis from 'lenis'
import 'lenis/dist/lenis.css'
import { SECTION_IDS, TIN_SCENES, clamp01, scrollState, smooth } from '@/lib/scrollState'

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
    // They are written for as many steps as the longest list on the page, and again
    // if a list grows (the step count changes with market and language).
    const style = document.createElement('style')
    document.head.appendChild(style)
    let ruleSteps = 0
    const writeStepRules = (n: number) => {
      let css = ''
      for (let s = 0; s < n; s++) {
        css += `[data-step="${s}"] [data-i="${s}"]{--on:1;visibility:visible}`
        for (let i = 0; i <= s; i++) css += `[data-step="${s}"] [data-i="${i}"]{--done:1}`
      }
      style.textContent = css
      ruleSteps = n
    }

    const lenis = reduced ? null : new Lenis({ lerp: 0.11, smoothWheel: true, autoRaf: false, anchors: true })
    scrollState.lenis = lenis

    const els = SECTION_IDS.map((id) => document.getElementById(`s-${id}`))
    const lastStep: number[] = SECTION_IDS.map(() => -1)
    let lastTheme = ''
    let scrolled = false
    let raf = 0

    // Neighbouring tin scenes form one run: the tin glides between them, and the 3D only
    // fades one object out and the next one in at the edges of a run. A scene that plays a
    // video is its own run, so the tin fades out before the video fades in (and back).
    const tin = new Set<string>(TIN_SCENES)
    const last = SECTION_IDS.length - 1
    const runStart: number[] = SECTION_IDS.map((_, i) => i)
    const runEnd: number[] = SECTION_IDS.map((_, i) => i)
    const linked = (a: number, b: number) => {
      const A = SECTION_IDS[a]
      const B = SECTION_IDS[b]
      return tin.has(A) && tin.has(B) && !scrollState.videoOverride[A] && !scrollState.videoOverride[B]
    }
    const findRuns = () => {
      for (let i = 0; i <= last; i++) runStart[i] = i > 0 && linked(i - 1, i) ? runStart[i - 1] : i
      for (let i = last; i >= 0; i--) runEnd[i] = i < last && linked(i, i + 1) ? runEnd[i + 1] : i
    }

    const onPointer = (e: PointerEvent) => {
      scrollState.pointer.x = (e.clientX / window.innerWidth) * 2 - 1
      scrollState.pointer.y = -((e.clientY / window.innerHeight) * 2 - 1)
    }
    window.addEventListener('pointermove', onPointer, { passive: true })

    let skew = 0
    let lastSkew = 0
    const tick = (time: number) => {
      lenis?.raf(time)
      const vh = window.innerHeight
      const centre = vh / 2
      let best = -1
      let bestW = 0
      const rects = els.map((el) => el?.getBoundingClientRect())
      findRuns()

      els.forEach((el, idx) => {
        const r = rects[idx]
        if (!el || !r) return
        const id = SECTION_IDS[idx]
        const st = scrollState.sections[id]

        st.p = clamp01((vh - r.top) / (vh + r.height))
        const travel = r.height - vh
        st.pin = travel > 10 ? clamp01(-r.top / travel) : st.p

        const dist = r.top > centre ? r.top - centre : r.bottom < centre ? centre - r.bottom : 0
        st.w = 1 - smooth(dist / (vh * 0.45))

        // How far the middle of the screen sits inside this scene's run (0 at its edges).
        const top = rects[runStart[idx]]?.top ?? r.top
        const bottom = rects[runEnd[idx]]?.bottom ?? r.bottom
        st.v = clamp01(Math.min(centre - top, bottom - centre) / (vh * 0.3))

        const steps = Number(el.dataset.steps || 0)
        if (steps > 0) {
          if (steps > ruleSteps) writeStepRules(steps)
          st.step = Math.min(steps - 1, Math.floor(st.pin * steps))
          if (st.step !== lastStep[idx]) {
            el.dataset.step = String(st.step)
            lastStep[idx] = st.step
          }
        }

        el.style.setProperty('--p', st.p.toFixed(4))
        el.style.setProperty('--pin', st.pin.toFixed(4))

        // The copy fades out as its scene leaves, before the next scene takes the screen.
        const out = smooth((r.bottom - centre) / (vh * 0.3))
        el.style.setProperty('--out', out.toFixed(3))
        const gone = out < 0.02
        if (gone !== el.classList.contains('is-out')) el.classList.toggle('is-out', gone)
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

      // The nav gets a soft backdrop once the page has moved, so copy scrolling under it stays clear of the logo.
      const isScrolled = window.scrollY > 24
      if (isScrolled !== scrolled) {
        document.documentElement.classList.toggle('scrolled', isScrolled)
        scrolled = isScrolled
      }

      const max = document.documentElement.scrollHeight - vh
      scrollState.progress = max > 0 ? clamp01(window.scrollY / max) : 0
      document.documentElement.style.setProperty('--page-p', scrollState.progress.toFixed(4))
      // lean the copy a little with the scroll speed
      const v = Math.max(-3, Math.min(3, (lenis?.velocity ?? 0) * 0.06))
      skew += (v - skew) * 0.15
      if (Math.abs(skew - lastSkew) > 0.01) {
        document.documentElement.style.setProperty('--vel', skew.toFixed(3))
        lastSkew = skew
      }

      raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)

    return () => {
      cancelAnimationFrame(raf)
      window.removeEventListener('pointermove', onPointer)
      lenis?.destroy()
      scrollState.lenis = null
      style.remove()
      document.documentElement.classList.remove('scrolled')
    }
  }, [])

  return null
}
