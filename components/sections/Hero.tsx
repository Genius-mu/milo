'use client'

import { useI18n } from '@/lib/i18n'
import Scene, { d } from '@/components/ui/Scene'

export default function Hero() {
  const { copy } = useI18n()
  const c = copy.hero
  return (
    <Scene id="hero" theme="green">
      <p className="eyebrow reveal" style={d(0)}>
        {c.eyebrow}
      </p>
      <h1 id="h-hero" className="display display-xl reveal mt-3" style={d(1)}>
        {c.title}
      </h1>
      <p className="lede reveal mt-6" style={d(2)}>
        {c.sub}
      </p>
      <div className="reveal mt-8 flex flex-wrap items-center gap-3" style={d(3)}>
        <span className="chip">
          <span className="h-2 w-2 rounded-full bg-[var(--accent)]" />
          {c.fact}
        </span>
        <span className="chip hidden md:inline-flex">↻ {c.drag}</span>
      </div>
      <div className="reveal mt-14 flex items-center gap-3 text-xs font-bold uppercase tracking-[0.2em] text-[var(--muted)]" style={d(4)}>
        <span className="relative block h-10 w-6 rounded-full border-2 border-[var(--line)]">
          <span className="absolute left-1/2 top-2 h-2 w-1 -translate-x-1/2 rounded-full motion-safe:animate-bounce bg-[var(--accent)]" />
        </span>
        {c.scroll}
      </div>
    </Scene>
  )
}
