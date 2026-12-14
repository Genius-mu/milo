'use client'

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import type { Copy, Lang, Market } from '@/content/types'
import { en } from '@/content/en'
import { es } from '@/content/es'
import { ms } from '@/content/ms'
import { SKINS } from '@/content/skins'
import { scrollState } from './scrollState'

const BASE: Record<Lang, Copy> = { en, es, ms }

function isObj(v: unknown): v is Record<string, unknown> {
  return typeof v === 'object' && v !== null && !Array.isArray(v)
}

function merge<T>(base: T, over: unknown): T {
  if (!isObj(over) || !isObj(base)) return (over ?? base) as T
  const out: Record<string, unknown> = { ...base }
  for (const k of Object.keys(over)) {
    const b = (base as Record<string, unknown>)[k]
    const o = over[k]
    out[k] = isObj(b) && isObj(o) ? merge(b, o) : o ?? b
  }
  return out as T
}

export function getCopy(lang: Lang, market: Market): Copy {
  const skin = SKINS[market]?.[lang]
  return skin ? merge(BASE[lang], skin) : BASE[lang]
}

type Ctx = {
  lang: Lang
  market: Market
  copy: Copy
  setLang: (l: Lang) => void
  setMarket: (m: Market) => void
}

const I18nContext = createContext<Ctx | null>(null)

function read<T extends string>(key: string, allowed: readonly T[], fallback: T): T {
  try {
    const v = localStorage.getItem(key) as T | null
    return v && allowed.includes(v) ? v : fallback
  } catch {
    return fallback
  }
}

function write(key: string, value: string) {
  try {
    localStorage.setItem(key, value)
  } catch {
    /* storage can be unavailable; the switch still works for this visit */
  }
}

export function I18nProvider({ children }: { children: React.ReactNode }) {
  const [lang, setLangState] = useState<Lang>('en')
  const [market, setMarketState] = useState<Market>('global')

  // Restore choices after hydration. ?market=ng in the URL wins (handy for pitch links).
  useEffect(() => {
    const params = new URLSearchParams(window.location.search)
    const urlMarket = params.get('market')
    const urlLang = params.get('lang')
    // Saved choices can only be read after hydration, so the server and first client render match.
    /* eslint-disable react-hooks/set-state-in-effect */
    setLangState(urlLang === 'es' || urlLang === 'ms' || urlLang === 'en' ? urlLang : read('milo-lang', ['en', 'es', 'ms'] as const, 'en'))
    setMarketState(urlMarket === 'ng' || urlMarket === 'global' ? urlMarket : read('milo-market', ['global', 'ng'] as const, 'global'))
    /* eslint-enable react-hooks/set-state-in-effect */
  }, [])

  useEffect(() => {
    document.documentElement.lang = lang
  }, [lang])

  useEffect(() => {
    scrollState.market = market
  }, [market])

  const setLang = useCallback((l: Lang) => {
    setLangState(l)
    write('milo-lang', l)
  }, [])
  const setMarket = useCallback((m: Market) => {
    setMarketState(m)
    write('milo-market', m)
  }, [])

  const copy = useMemo(() => getCopy(lang, market), [lang, market])

  // Let the 3D scene know how many orbs and packs to draw.
  useEffect(() => {
    scrollState.orbCount = copy.activgo.items.length
    scrollState.orbKinds = copy.activgo.items.map((item) => /^(B\d|vit)/i.test(item))
    scrollState.orbLabels = copy.activgo.items
    scrollState.coreLabel = copy.activgo.core
    scrollState.packShapes = copy.range.packs.map((p) => p.shape)
    scrollState.packNames = copy.range.packs.map((p) => p.name)
    window.dispatchEvent(new Event('milo:copy'))
  }, [copy])

  return <I18nContext.Provider value={{ lang, market, copy, setLang, setMarket }}>{children}</I18nContext.Provider>
}

export function useI18n() {
  const ctx = useContext(I18nContext)
  if (!ctx) throw new Error('useI18n must be used inside I18nProvider')
  return ctx
}
