'use client'

import { useI18n } from '@/lib/i18n'
import Scene, { Heading, d } from '@/components/ui/Scene'

export default function Tomorrow() {
  const { copy } = useI18n()
  const c = copy.tomorrow
  return (
    <Scene id="tomorrow" theme="cream" minHeight="120svh">
      <Heading id="tomorrow" eyebrow={c.eyebrow} title={c.title} />
      <div className="mt-8 grid gap-3">
        {c.tiles.map((tile, i) => (
          <div key={tile.title} className="reveal rounded-2xl border border-[var(--line)] bg-[var(--chip)] p-5 backdrop-blur" style={d(2 + i)}>
            <div className="font-display text-2xl uppercase tracking-wide text-[var(--accent)]">{tile.title}</div>
            <div className="mt-1 text-[var(--muted)]">{tile.text}</div>
          </div>
        ))}
      </div>
    </Scene>
  )
}
