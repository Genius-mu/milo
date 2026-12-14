'use client'

import { useI18n } from '@/lib/i18n'
import Scene, { Heading, d } from '@/components/ui/Scene'

const SWATCH = ['#f2b632', '#fbf6ec', '#5b351f']

export default function Inside() {
  const { copy } = useI18n()
  const c = copy.inside
  return (
    <Scene id="inside" theme="cocoa" pin={240} steps={c.layers.length}>
      <Heading id="inside" eyebrow={c.eyebrow} title={c.title} />
      <p className="lede reveal mt-5" style={d(2)}>
        {c.body}
      </p>
      <div className="reveal mt-8 grid gap-3" style={d(3)}>
        {c.layers.map((l, i) => (
          <div key={i} data-i={i} className="step flex items-center gap-4 rounded-2xl border border-[var(--line)] bg-[var(--chip)] p-4 backdrop-blur">
            <span className="h-10 w-10 shrink-0 rounded-full shadow-inner" style={{ background: SWATCH[i] }} />
            <div>
              <div className="font-display text-2xl uppercase tracking-wide">{l.title}</div>
              <div className="text-sm text-[var(--muted)]">{l.text}</div>
            </div>
          </div>
        ))}
      </div>
    </Scene>
  )
}
