'use client'

import { useEffect, useState } from 'react'
import { useI18n } from '@/lib/i18n'
import Scene, { Heading, d } from '@/components/ui/Scene'

export default function Champions() {
  const { copy } = useI18n()
  const c = copy.champions
  const [swishes, setSwishes] = useState(0)

  // The 3D hoop announces every ball through the net.
  useEffect(() => {
    const add = () => setSwishes((n) => n + 1)
    window.addEventListener('milo:swish', add)
    return () => window.removeEventListener('milo:swish', add)
  }, [])

  return (
    <Scene id="champions" theme="gold" pin={240} steps={c.items.length}>
      <Heading id="champions" eyebrow={c.eyebrow} title={c.title} xl />
      <p className="lede reveal mt-5" style={d(2)}>
        {c.body}
      </p>
      <ul className="reveal mt-8 space-y-3" style={d(3)}>
        {c.items.map((item, i) => (
          <li key={item} data-i={i} className="step flex items-start gap-3 text-lg font-semibold">
            <span className="mt-2 h-2.5 w-2.5 shrink-0 rotate-45 bg-[var(--accent)]" />
            {item}
          </li>
        ))}
      </ul>
      <div className="reveal mt-8 flex flex-wrap items-center gap-3" style={d(4)}>
        <span className="chip font-black tabular-nums" aria-live="polite">
          🏀 {c.swishes}: {swishes}
        </span>
        <span className="text-sm font-semibold text-[var(--muted)]">{c.tap}</span>
      </div>
    </Scene>
  )
}
