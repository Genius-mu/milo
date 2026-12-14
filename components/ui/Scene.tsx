import type { SectionId } from '@/lib/scrollState'

type Props = {
  id: SectionId
  theme: 'green' | 'cream' | 'cocoa' | 'gold'
  /** Pinned scenes stay on screen while their animation plays; value = height in vh. */
  pin?: number
  /** Number of steps (sets data-steps; ScrollEngine writes data-step). */
  steps?: number
  /** Extra layers inside the sticky frame (e.g. a Flow video slot). */
  media?: React.ReactNode
  minHeight?: string
  children: React.ReactNode
}

export default function Scene({ id, theme, pin, steps, media, minHeight, children }: Props) {
  return (
    <section
      id={`s-${id}`}
      data-theme={theme}
      data-steps={steps || undefined}
      data-step={steps ? 0 : undefined}
      className={`scene ${pin ? 'scene-pinned' : ''}`}
      style={pin ? { height: `${pin}vh` } : minHeight ? { minHeight } : undefined}
      aria-labelledby={`h-${id}`}
    >
      <div className="scene-frame">
        {media}
        <div className="scene-copy">{children}</div>
      </div>
    </section>
  )
}

/** Eyebrow + big headline, used by every scene. */
/** powder: the headline is an outline that fills with malt powder as the scene plays (pinned scenes). */
export function Heading({ id, eyebrow, title, xl, powder }: { id: SectionId; eyebrow: string; title: string; xl?: boolean; powder?: boolean }) {
  return (
    <>
      <p className="eyebrow reveal" style={{ '--d': 0 } as React.CSSProperties}>
        {eyebrow}
      </p>
      <h2 id={`h-${id}`} className={`display reveal mt-3 ${xl ? 'display-xl' : ''} ${powder ? 'powder-title' : ''}`} style={{ '--d': 1 } as React.CSSProperties}>
        {title}
      </h2>
    </>
  )
}

export const d = (n: number) => ({ '--d': n }) as React.CSSProperties
