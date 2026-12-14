'use client'

import { useI18n } from '@/lib/i18n'
import Scene, { Heading, d } from '@/components/ui/Scene'

export default function Grain() {
  const { copy } = useI18n()
  const c = copy.grain
  return (
    <Scene id="grain" theme="cream" pin={280} steps={c.steps.length}>
      <Heading powder id="grain" eyebrow={c.eyebrow} title={c.title} />
      <p className="lede reveal mt-5" style={d(2)}>
        {c.body}
      </p>
      <ol className="reveal relative mt-8 space-y-5 pl-1" style={d(3)}>
        <span className="absolute bottom-4 left-[1.05rem] top-4 w-px bg-[var(--line)]" aria-hidden="true" />
        <span
          className="absolute left-[1.05rem] top-4 w-px origin-top bg-[var(--accent)]"
          style={{ height: 'calc(100% - 2rem)', transform: 'scaleY(var(--pin, 0))' }}
          aria-hidden="true"
        />
        {c.steps.map((s, i) => (
          <li key={i} data-i={i} className="step relative flex items-start gap-4">
            <span className="step-dot mt-0.5 grid h-8 w-8 shrink-0 place-items-center rounded-full text-xs font-black">
              <span className="relative z-10">{String(i + 1).padStart(2, '0')}</span>
            </span>
            <div>
              <div className="font-display text-2xl uppercase tracking-wide">{s.title}</div>
              <div className="text-[var(--muted)]">{s.text}</div>
            </div>
          </li>
        ))}
      </ol>
    </Scene>
  )
}
