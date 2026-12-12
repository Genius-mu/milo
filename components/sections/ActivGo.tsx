'use client'

import { useI18n } from '@/lib/i18n'
import Scene, { Heading, d } from '@/components/ui/Scene'

export default function ActivGo() {
  const { copy } = useI18n()
  const c = copy.activgo
  return (
    <Scene id="activgo" theme="cocoa" pin={260} steps={c.items.length}>
      <Heading id="activgo" eyebrow={c.eyebrow} title={c.title} />
      <p className="lede reveal mt-5" style={d(2)}>
        {c.body}
      </p>
      <div className="reveal mt-7" style={d(3)}>
        <span className="chip !border-[var(--accent)] font-black tracking-[0.18em] text-[var(--accent)]">● {c.core}</span>
      </div>
      <ul className="reveal no-scrollbar mt-4 flex flex-wrap gap-2" style={d(4)}>
        {c.items.map((item, i) => {
          const vitamin = /^(B\d|vit)/i.test(item)
          return (
            <li key={item} data-i={i} className="step chip">
              <span className={`h-2.5 w-2.5 rounded-full ${vitamin ? 'bg-[#f2b632]' : 'bg-[#f4f1ea]'}`} />
              {item}
            </li>
          )
        })}
      </ul>
      <p className="reveal mt-6 text-sm text-[var(--muted)]" style={d(5)}>
        {c.note}
      </p>
    </Scene>
  )
}
