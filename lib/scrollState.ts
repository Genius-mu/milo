import type Lenis from 'lenis'
import type { Market, PackShape } from '@/content/types'

/**
 * The 13 scenes, top to bottom. Each one is a <section id={`s-${id}`}>.
 * The scroll engine measures them every frame and writes the numbers here.
 * The 3D scene only READS this object inside useFrame, so scrolling never
 * triggers a React re-render.
 */
export const SECTION_IDS = [
  'hero',
  'pour',
  'inside',
  'activgo',
  'grain',
  'quality',
  'since',
  'world',
  'champions',
  'range',
  'yourway',
  'tomorrow',
  'build',
  'footer',
] as const

export type SectionId = (typeof SECTION_IDS)[number]

/**
 * Scenes that share the tin. Neighbouring tin scenes hand the tin over to each
 * other; every other change of scene swaps one object out before the next comes in.
 */
export const TIN_SCENES: SectionId[] = ['hero', 'pour', 'quality', 'since', 'footer']

export type SectionState = {
  /** 0 → 1 while the section crosses the screen (0.5 = centred). */
  p: number
  /** 0 → 1 while a pinned section is stuck to the screen. */
  pin: number
  /** 0 → 1 how much this section "owns" the screen right now. */
  w: number
  /**
   * 0 → 1 how much this section's 3D may show. Only one scene (or one run of
   * neighbouring tin scenes) is above 0 at a time, so two scenes' objects never overlap.
   */
  v: number
  /** Active step for sections that have steps (data-steps). */
  step: number
}

const blank = (): SectionState => ({ p: 0, pin: 0, w: 0, v: 0, step: 0 })

export const scrollState = {
  /** 0 → 1 over the whole page. */
  progress: 0,
  sections: Object.fromEntries(SECTION_IDS.map((id) => [id, blank()])) as Record<SectionId, SectionState>,
  /** Sections where a Flow video is covering the 3D right now. */
  videoOverride: {} as Partial<Record<SectionId, boolean>>,
  /** Sections that have a Flow video at all (even when it is not on screen). */
  videoFound: {} as Partial<Record<SectionId, boolean>>,
  /** Orb labels for the Activ-Go atom (vitamin and mineral names, in the current language). */
  orbLabels: [] as string[],
  /** Name on the atom's nucleus (PROTOMALT globally, ACTIV-GO in Nigeria). */
  coreLabel: 'PROTOMALT',
  /** Mouse, -1 → 1. */
  pointer: { x: 0, y: 0 },
  market: 'global' as Market,
  orbCount: 6,
  /** true = vitamin orb (gold), false = mineral orb (white). */
  orbKinds: [true, true, true, true, true, false] as boolean[],
  packNames: [] as string[],
  packShapes: ['tin', 'sachet', 'rtd', 'box', 'bag', 'bar'] as PackShape[],
  lowPower: false,
  reducedMotion: false,
  lenis: null as Lenis | null,
  /** Build your Milo: the visitor's choices (read by the 3D cup). */
  build: { hot: true, spoons: 4, crunch: 1 },
}

/** Scroll smoothly to step `i` of a pinned section (used by pins, packs and mode buttons). */
export function scrollToStep(id: SectionId, i: number, steps: number) {
  const el = document.getElementById(`s-${id}`)
  if (!el) return
  const top = el.getBoundingClientRect().top + window.scrollY
  const travel = Math.max(0, el.offsetHeight - window.innerHeight)
  const target = top + travel * ((i + 0.5) / steps)
  if (scrollState.lenis) scrollState.lenis.scrollTo(target, { duration: 1.2 })
  else window.scrollTo({ top: target, behavior: 'smooth' })
}

export const clamp01 = (v: number) => Math.min(1, Math.max(0, v))
export const smooth = (v: number) => {
  const t = clamp01(v)
  return t * t * (3 - 2 * t)
}
