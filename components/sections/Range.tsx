'use client'

import { useI18n } from '@/lib/i18n'
import { scrollToStep } from '@/lib/scrollState'
import Scene, { Heading, d } from '@/components/ui/Scene'

export default function Range() {
  const { copy } = useI18n()
  const c = copy.range
  const n = c.packs.length
  return (
    <Scene id="range" theme="cream" pin={300} steps={n}>
      <Heading id="range" eyebrow={c.eyebrow} title={c.title} />
      <p className="lede reveal mt-5" style={d(2)}>
        {c.body}
      </p>
      <ul className="reveal mt-7 grid grid-cols-2 gap-2" style={d(3)}>
        {c.packs.map((p, i) => (
          <li key={`${p.name}-${i}`} data-i={i} className="step">
            <button
              onClick={() => scrollToStep('range', i, n)}
              className="w-full rounded-xl border border-[var(--line)] bg-[var(--chip)] px-3 py-2.5 text-left backdrop-blur transition hover:border-[var(--accent)]"
            >
              <div className="text-sm font-bold">{p.name}</div>
              <div className="text-xs text-[var(--muted)]">{p.note}</div>
            </button>
          </li>
        ))}
      </ul>
      <p className="reveal mt-4 text-xs text-[var(--muted)]" style={d(4)}>
        {c.note}
      </p>
    </Scene>
  )
}
