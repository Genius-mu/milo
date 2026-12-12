'use client'

import { COUNTRIES } from '@/content/countries'
import { useI18n } from '@/lib/i18n'
import { scrollToStep } from '@/lib/scrollState'
import Scene, { Heading, d } from '@/components/ui/Scene'

export default function World() {
  const { copy, lang } = useI18n()
  const c = copy.world
  const n = COUNTRIES.length
  return (
    <Scene id="world" theme="green" pin={340} steps={n}>
      <Heading id="world" eyebrow={c.eyebrow} title={c.title} />
      <p className="lede reveal mt-5" style={d(2)}>
        {c.body}
      </p>

      {/* One card per country, stacked; the active step shows. */}
      <div className="reveal relative mt-7 h-[9.5rem] sm:h-[8.5rem]" style={d(3)}>
        {COUNTRIES.map((country, i) => {
          const t = country.text[lang]
          return (
            <article key={country.id} data-i={i} className="swap absolute inset-0 rounded-2xl border border-[var(--line)] bg-[var(--chip)] p-5 backdrop-blur" aria-live="polite">
              <div className="flex items-baseline justify-between gap-3">
                <h3 className="font-display text-3xl uppercase tracking-wide">{t.name}</h3>
                <span className="text-xs font-bold tabular-nums text-[var(--muted)]">
                  {String(i + 1).padStart(2, '0')} / {String(n).padStart(2, '0')}
                </span>
              </div>
              <p className="mt-1 text-sm">
                <span className="font-bold text-[var(--accent)]">{c.drinks}: </span>
                {t.ritual}
              </p>
              <p className="mt-1 text-sm text-[var(--muted)]">{t.fact}</p>
            </article>
          )
        })}
      </div>

      <div className="reveal mt-4" style={d(4)}>
        <p className="mb-2 text-xs font-bold uppercase tracking-[0.18em] text-[var(--muted)]">{c.hint}</p>
        <div className="no-scrollbar -mx-1 flex gap-1.5 overflow-x-auto px-1 pb-1">
          {COUNTRIES.map((country, i) => (
            <button
              key={country.id}
              data-i={i}
              onClick={() => scrollToStep('world', i, n)}
              className="step chip shrink-0 !px-3 !py-1.5 text-xs"
            >
              {country.text[lang].name}
            </button>
          ))}
        </div>
      </div>
    </Scene>
  )
}
