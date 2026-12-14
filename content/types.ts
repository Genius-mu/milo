export type Lang = 'en' | 'es' | 'ms'
export type Market = 'global' | 'ng'

export const LANGS: { id: Lang; label: string; name: string }[] = [
  { id: 'en', label: 'EN', name: 'English' },
  { id: 'es', label: 'ES', name: 'Español' },
  { id: 'ms', label: 'MS', name: 'Bahasa Melayu' },
]

/** Shapes the 3D pack carousel knows how to draw. */
export type PackShape = 'tin' | 'sachet' | 'pouch' | 'rtd' | 'box' | 'bag' | 'bar' | 'cube'

export type Step = { title: string; text: string }
export type Pack = { name: string; note: string; shape: PackShape }

export type Copy = {
  nav: {
    concept: string
    language: string
    market: string
    global: string
    nigeria: string
    skip: string
    sound: string
  }
  intro: { loading: string }
  hero: { eyebrow: string; title: string; sub: string; fact: string; scroll: string; drag: string }
  pour: { eyebrow: string; title: string; body: string; steps: string[]; stir: string }
  inside: { eyebrow: string; title: string; body: string; layers: Step[] }
  activgo: { eyebrow: string; title: string; body: string; core: string; items: string[]; note: string }
  grain: { eyebrow: string; title: string; body: string; steps: Step[] }
  quality: { eyebrow: string; title: string; body: string; gates: string[]; fact: string; genuine: string }
  since: { eyebrow: string; title: string; items: { year: string; text: string }[] }
  world: { eyebrow: string; title: string; body: string; hint: string; drinks: string }
  champions: { eyebrow: string; title: string; body: string; items: string[]; tap: string; swishes: string }
  range: { eyebrow: string; title: string; body: string; packs: Pack[]; note: string }
  yourway: { eyebrow: string; title: string; body: string; modes: Step[] }
  tomorrow: { eyebrow: string; title: string; tiles: Step[] }
  build: {
    eyebrow: string
    title: string
    body: string
    temp: string
    hot: string
    cold: string
    spoons: string
    crunch: string
    crunchLevels: string[]
    save: string
    share: string
    cardTitle: string
    cardSpoons: string
  }
  footer: {
    title: string
    body: string
    pick: string
    credit: string
    trademark: string
    sources: string
    top: string
  }
}

/** Deep-partial, used by market skins to override only what changes. */
export type DeepPartial<T> = {
  [K in keyof T]?: T[K] extends (infer U)[] ? U[] : T[K] extends object ? DeepPartial<T[K]> : T[K]
}
