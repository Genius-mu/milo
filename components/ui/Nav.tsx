'use client'

import { LANGS, type Market } from '@/content/types'
import { useI18n } from '@/lib/i18n'

export default function Nav() {
  const { copy, lang, setLang, market, setMarket } = useI18n()
  const markets: { id: Market; label: string }[] = [
    { id: 'global', label: copy.nav.global },
    { id: 'ng', label: copy.nav.nigeria },
  ]

  return (
    <header className="fixed inset-x-0 top-0 z-40">
      <div className="h-[3px] w-full bg-[var(--line)]">
        <div className="progress h-full bg-[var(--accent)]" />
      </div>
      <nav className="flex items-center justify-between gap-3 px-[clamp(1rem,4vw,3rem)] py-4">
        <a href="#s-hero" className="flex items-center gap-3" aria-label="Milo concept, back to top">
          <span className="font-display text-3xl leading-none tracking-wide">MILO</span>
          <span className="hidden rounded-full border border-[var(--line)] px-2.5 py-1 text-[0.65rem] font-bold uppercase tracking-[0.16em] text-[var(--muted)] sm:inline">
            {copy.nav.concept}
          </span>
        </a>

        <div className="flex items-center gap-2">
          <div className="flex rounded-full border border-[var(--line)] bg-[var(--chip)] p-1 backdrop-blur" role="group" aria-label={copy.nav.market}>
            {markets.map((m) => (
              <button
                key={m.id}
                onClick={() => setMarket(m.id)}
                aria-pressed={market === m.id}
                className={`rounded-full px-3 py-1.5 text-xs font-bold transition ${market === m.id ? 'bg-[var(--accent)] text-[var(--bg)]' : 'text-[var(--muted)] hover:text-[var(--fg)]'}`}
              >
                {m.label}
              </button>
            ))}
          </div>
          <div className="flex rounded-full border border-[var(--line)] bg-[var(--chip)] p-1 backdrop-blur" role="group" aria-label={copy.nav.language}>
            {LANGS.map((l) => (
              <button
                key={l.id}
                onClick={() => setLang(l.id)}
                aria-pressed={lang === l.id}
                title={l.name}
                className={`rounded-full px-2.5 py-1.5 text-xs font-bold transition ${lang === l.id ? 'bg-[var(--fg)] text-[var(--bg)]' : 'text-[var(--muted)] hover:text-[var(--fg)]'}`}
              >
                {l.label}
              </button>
            ))}
          </div>
        </div>
      </nav>
    </header>
  )
}
