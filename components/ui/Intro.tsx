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
        <div className="font-display text-[clamp(4rem,14vw,9rem)] leading-none">MILO</div>
        <div className="mx-auto mt-5 h-[3px] w-40 overflow-hidden rounded-full bg-white/20">
          <div className="h-full w-1/2 rounded-full bg-[#f2b632] motion-safe:animate-[intro_1.1s_ease-in-out_infinite]" />
        </div>
        <p className="mt-4 text-xs font-bold uppercase tracking-[0.25em] text-white/70">{copy.intro.loading}</p>
      </div>
      <style>{`@keyframes intro{0%{transform:translateX(-100%)}100%{transform:translateX(200%)}}`}</style>
    </div>
  )
}
