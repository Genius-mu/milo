'use client'

import { useI18n } from '@/lib/i18n'
import Scene, { Heading, d } from '@/components/ui/Scene'

export default function Champions() {
  const { copy } = useI18n()
  const c = copy.champions
  return (
    <Scene id="champions" theme="gold" minHeight="130svh">
      <Heading id="champions" eyebrow={c.eyebrow} title={c.title} xl />
      <p className="lede reveal mt-5" style={d(2)}>
        {c.body}
      </p>
      <ul className="mt-8 space-y-3">
        {c.items.map((item, i) => (
          <li key={item} className="reveal flex items-start gap-3 text-lg font-semibold" style={d(3 + i)}>
            <span className="mt-2 h-2.5 w-2.5 shrink-0 rotate-45 bg-[var(--accent)]" />
            {item}
          </li>
        ))}
      </ul>
    </Scene>
  )
}
