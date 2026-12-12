'use client'

import { useI18n } from '@/lib/i18n'
import Scene, { Heading, d } from '@/components/ui/Scene'

export default function Quality() {
  const { copy } = useI18n()
  const c = copy.quality
  return (
    <Scene id="quality" theme="green" pin={240} steps={c.gates.length}>
      <Heading id="quality" eyebrow={c.eyebrow} title={c.title} />
      <p className="lede reveal mt-5" style={d(2)}>
        {c.body}
      </p>
      <div className="reveal mt-8 flex flex-wrap gap-2" style={d(3)}>
        {c.gates.map((g, i) => (
          <span key={g} data-i={i} className="step chip">
            <span className="step-dot grid h-5 w-5 place-items-center rounded-full text-[0.6rem] font-black">
              <span className="relative z-10">✓</span>
            </span>
            {g}
          </span>
        ))}
      </div>
      <p className="reveal mt-8 border-l-2 border-[var(--accent)] pl-4 text-lg font-semibold" style={d(4)}>
        {c.fact}
      </p>
      <p className="reveal mt-4 text-sm text-[var(--muted)]" style={d(5)}>
        {c.genuine}
      </p>
    </Scene>
  )
}
