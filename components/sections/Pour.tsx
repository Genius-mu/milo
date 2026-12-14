'use client'

import { useI18n } from '@/lib/i18n'
import Scene, { Heading, d } from '@/components/ui/Scene'
import ScrubVideo from '@/components/ui/ScrubVideo'

export default function Pour() {
  const { copy } = useI18n()
  const c = copy.pour
  return (
    <Scene id="pour" theme="cream" pin={320} steps={c.steps.length} media={<ScrubVideo id="pour" src="/media/pour.mp4" end={0.42} />}>
      <Heading id="pour" eyebrow={c.eyebrow} title={c.title} />
      <p className="lede reveal mt-5" style={d(2)}>
        {c.body}
      </p>
      <ol className="reveal mt-8 space-y-4" style={d(3)}>
        {c.steps.map((s, i) => (
          <li key={i} data-i={i} className="step flex items-center gap-4">
            <span className="step-dot grid h-9 w-9 shrink-0 place-items-center rounded-full text-sm font-black">
              <span className="relative z-10">{i + 1}</span>
            </span>
            <span className="text-lg font-semibold">{s}</span>
          </li>
        ))}
      </ol>
      {/* appears while the camera is over the glass (ScrollEngine sets --pin) */}
      <p className="stir-hint chip mt-7 !border-[var(--accent)] text-sm" aria-hidden="true">
        <span className="stir-icon" />
        {c.stir}
      </p>
    </Scene>
  )
}
