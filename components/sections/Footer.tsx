'use client'

import { COUNTRIES } from '@/content/countries'
import { useI18n } from '@/lib/i18n'
import Scene, { Heading, d } from '@/components/ui/Scene'

export default function Footer() {
  const { copy, lang } = useI18n()
  const c = copy.footer
  return (
    <Scene id="footer" theme="green">
      <Heading id="footer" eyebrow="MILO" title={c.title} xl />
      <p className="lede reveal mt-5" style={d(2)}>
        {c.body}
      </p>
      <nav aria-label={c.pick} className="reveal mt-7 grid grid-cols-2 gap-2 sm:grid-cols-4" style={d(3)}>
        {COUNTRIES.map((country) => (
          <a
            key={country.id}
            href={country.site}
            target="_blank"
            rel="noopener noreferrer"
            className="rounded-xl border border-[var(--line)] bg-[var(--chip)] px-3 py-2.5 text-sm font-bold backdrop-blur transition hover:border-[var(--accent)] hover:text-[var(--accent)]"
          >
            {country.text[lang].name} ↗
          </a>
        ))}
      </nav>
      <div className="reveal mt-10 space-y-1 border-t border-[var(--line)] pt-6 text-xs text-[var(--muted)]" style={d(4)}>
        <p className="font-bold text-[var(--fg)]">{c.credit}</p>
        <p>{c.trademark}</p>
        <p>{c.sources}</p>
        <a href="#s-hero" className="mt-3 inline-block font-bold text-[var(--accent)]">
          ↑ {c.top}
        </a>
      </div>
    </Scene>
  )
}
