'use client'

import { LANGS, type Market } from '@/content/types'
import { useI18n } from '@/lib/i18n'
import { scrollState } from '@/lib/scrollState'

/** Jump keyboard focus past the nav to the page content. */
function skipToContent(e: React.MouseEvent) {
  const main = document.getElementById('content')
  if (!main) return
  e.preventDefault()
  main.focus({ preventScroll: true })
  if (scrollState.lenis) scrollState.lenis.scrollTo(main)
  else main.scrollIntoView()
}

export default function Nav() {
  const { copy, lang, setLang, market, setMarket } = useI18n()
  const markets: { id: Market; label: string }[] = [
    { id: 'global', label: copy.nav.global },
    { id: 'ng', label: copy.nav.nigeria },
  ]

  return (
    <header className="nav-shade fixed inset-x-0 top-0 z-40">
      <a
        href="#content"
        onClick={skipToContent}
        className="absolute left-4 top-4 z-50 -translate-y-[200%] rounded-full bg-[var(--accent)] px-4 py-2 text-sm font-bold text-[var(--bg)] transition-transform focus:translate-y-0"
      >
        {copy.nav.skip}
      </a>
      <div className="h-[3px] w-full bg-[var(--line)]">
        <div className="progress h-full bg-[var(--accent)]" />
      </div>
      <nav className="flex items-center justify-between gap-3 px-[clamp(1rem,4vw,3rem)] py-4">
        <a href="#s-hero" className="flex items-center gap-3" aria-label={`MILO, ${copy.footer.top}`}>
          <span className="font-display text-3xl leading-none tracking-wide">MILO</span>
          <span className="hidden rounded-full border border-[var(--line)] px-2.5 py-1 text-[0.65rem] font-bold uppercase tracking-[0.16em] text-[var(--muted)] sm:inline">
            {copy.nav.concept}
          </span>
        </a>

        <div className="flex items-center gap-1.5 sm:gap-2">
          <div className="flex rounded-full border border-[var(--line)] bg-[var(--chip)] p-1 backdrop-blur" role="group" aria-label={copy.nav.market}>
            {markets.map((m) => (
              <button
                key={m.id}
                onClick={() => setMarket(m.id)}
                aria-pressed={market === m.id}
                className={`rounded-full px-2.5 py-1.5 text-xs font-bold transition sm:px-3 ${market === m.id ? 'bg-[var(--accent)] text-[var(--bg)]' : 'text-[var(--muted)] hover:text-[var(--fg)]'}`}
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
                className={`rounded-full px-2 py-1.5 text-xs font-bold transition sm:px-2.5 ${lang === l.id ? 'bg-[var(--fg)] text-[var(--bg)]' : 'text-[var(--muted)] hover:text-[var(--fg)]'}`}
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
