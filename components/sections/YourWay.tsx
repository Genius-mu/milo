'use client'

import { useI18n } from '@/lib/i18n'
import { scrollToStep } from '@/lib/scrollState'
import Scene, { Heading, d } from '@/components/ui/Scene'
import ScrubVideo from '@/components/ui/ScrubVideo'

const ICON = ['☕', '🧊', '✦']

export default function YourWay() {
  const { copy } = useI18n()
  const c = copy.yourway
  const n = c.modes.length
  return (
    <Scene id="yourway" theme="cocoa" pin={270} steps={n} media={<ScrubVideo id="yourway" src="/media/yourway.mp4" />}>
      <Heading id="yourway" eyebrow={c.eyebrow} title={c.title} />
      <p className="lede reveal mt-5" style={d(2)}>
        {c.body}
      </p>
      <div className="reveal mt-8 flex gap-2" role="tablist" style={d(3)}>
        {c.modes.map((m, i) => (
          <button key={m.title} data-i={i} role="tab" onClick={() => scrollToStep('yourway', i, n)} className="step chip !px-4 !py-2 text-sm font-bold">
            <span aria-hidden="true">{ICON[i]}</span>
            {m.title}
          </button>
        ))}
      </div>
      <div className="reveal relative mt-5 h-20" style={d(4)}>
        {c.modes.map((m, i) => (
          <p key={m.title} data-i={i} className="swap absolute inset-0 text-xl font-semibold leading-snug">
            {m.text}
          </p>
        ))}
      </div>
    </Scene>
  )
}
