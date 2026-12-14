'use client'

import { useEffect } from 'react'
import { useI18n } from '@/lib/i18n'

/** Green splash that fades out once the 3D has drawn its first frames. */
export default function Intro() {
  const { copy } = useI18n()
  useEffect(() => {
    // Never trap anyone behind the splash, even if WebGL is slow to start.
    const id = setTimeout(() => document.documentElement.classList.add('ready'), 4500)
    return () => clearTimeout(id)
  }, [])
  return (
    <div className="intro" aria-hidden="true">
      <div className="text-center">
        <div className="intro-word font-display text-[clamp(5rem,18vw,12rem)] leading-none">MILO</div>
        <p className="mt-4 text-xs font-bold uppercase tracking-[0.25em] text-white/70">{copy.intro.loading}</p>
      </div>
    </div>
  )
}
