'use client'

import { useI18n } from '@/lib/i18n'
import Scene, { Heading, d } from '@/components/ui/Scene'

export default function Since() {
  const { copy } = useI18n()
  const c = copy.since
  return (
    <Scene id="since" theme="cream" pin={260} steps={c.items.length}>
      <Heading id="since" eyebrow={c.eyebrow} title={c.title} xl />
      <ol className="reveal mt-8 space-y-4" style={d(2)}>
        {c.items.map((it, i) => (
          <li key={i} data-i={i} className="step grid grid-cols-[5.5rem_1fr] items-baseline gap-4 border-b border-[var(--line)] pb-4">
            <span className="font-display text-3xl text-[var(--accent)]">{it.year}</span>
            <span className="text-[var(--fg)]">{it.text}</span>
          </li>
        ))}
      </ol>
    </Scene>
  )
}
