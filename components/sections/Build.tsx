'use client'

import { useEffect, useState } from 'react'
import { useI18n } from '@/lib/i18n'
import { scrollState } from '@/lib/scrollState'
import { canvasToFile, drawCard } from '@/lib/card'
import Scene, { Heading, d } from '@/components/ui/Scene'

const say = (kind: string) => window.dispatchEvent(new CustomEvent('milo:build', { detail: kind }))

const pill = (on: boolean) =>
  `rounded-full px-4 py-2 text-sm font-bold transition ${on ? 'bg-[var(--accent)] text-[var(--bg)]' : 'border border-[var(--line)] bg-[var(--chip)] text-[var(--fg)] hover:border-[var(--accent)]'}`

export default function Build() {
  const { copy } = useI18n()
  const c = copy.build
  const [hot, setHot] = useState(true)
  const [spoons, setSpoons] = useState(4)
  const [crunch, setCrunch] = useState(1)
  const [canShare, setCanShare] = useState(false)
  const [busy, setBusy] = useState(false)

  // The 3D cup reads the choices straight from scrollState.
  useEffect(() => {
    scrollState.build = { hot, spoons, crunch }
  }, [hot, spoons, crunch])

  useEffect(() => {
    try {
      const probe = new File([''], 'x.png', { type: 'image/png' })
      setCanShare(!!navigator.canShare?.({ files: [probe] }))
    } catch {
      setCanShare(false)
    }
  }, [])

  const card = () =>
    drawCard({
      title: c.cardTitle,
      hot,
      spoons,
      spoonsLabel: c.cardSpoons,
      tempLabel: hot ? c.hot : c.cold,
      crunchTitle: c.crunch,
      crunchLabel: c.crunchLevels[crunch],
      crunch,
      credit: copy.footer.credit,
    })

  const save = async () => {
    setBusy(true)
    try {
      const canvas = await card()
      const a = document.createElement('a')
      a.href = canvas.toDataURL('image/png')
      a.download = 'my-milo.png'
      a.click()
    } finally {
      setBusy(false)
    }
  }

  const share = async () => {
    setBusy(true)
    try {
      const file = await canvasToFile(await card(), 'my-milo.png')
      if (file) await navigator.share({ files: [file], title: c.cardTitle })
    } catch {
      /* the visitor closed the share sheet */
    } finally {
      setBusy(false)
    }
  }

  return (
    <Scene id="build" theme="cocoa" minHeight="120svh">
      <Heading id="build" eyebrow={c.eyebrow} title={c.title} />
      <p className="lede reveal mt-5" style={d(2)}>
        {c.body}
      </p>

      <div className="reveal mt-7 space-y-5" style={d(3)}>
        <fieldset>
          <legend className="mb-2 text-xs font-bold uppercase tracking-[0.18em] text-[var(--muted)]">{c.temp}</legend>
          <div className="flex gap-2">
            <button className={pill(hot)} aria-pressed={hot} onClick={() => {
                setHot(true)
                say('hot')
              }}>
              ☕ {c.hot}
            </button>
            <button className={pill(!hot)} aria-pressed={!hot} onClick={() => {
                setHot(false)
                say('ice')
              }}>
              🧊 {c.cold}
            </button>
          </div>
        </fieldset>

        <fieldset>
          <legend className="mb-2 text-xs font-bold uppercase tracking-[0.18em] text-[var(--muted)]">
            {c.spoons}: <span className="text-[var(--accent)] tabular-nums">{spoons}</span>
          </legend>
          <div className="flex items-center gap-2">
            <button className={pill(false)} aria-label="−1" onClick={() => {
                setSpoons((n) => Math.max(1, n - 1))
                say('spoon')
              }}>
              −
            </button>
            <div className="flex gap-1.5" aria-hidden="true">
              {[1, 2, 3, 4, 5, 6].map((n) => (
                <span key={n} className={`h-3 w-3 rounded-full transition ${n <= spoons ? 'bg-[var(--accent)]' : 'bg-[var(--line)]'}`} />
              ))}
            </div>
            <button className={pill(false)} aria-label="+1" onClick={() => {
                setSpoons((n) => Math.min(6, n + 1))
                say('spoon')
              }}>
              +
            </button>
          </div>
        </fieldset>

        <fieldset>
          <legend className="mb-2 text-xs font-bold uppercase tracking-[0.18em] text-[var(--muted)]">{c.crunch}</legend>
          <div className="flex gap-2">
            {c.crunchLevels.map((label, i) => (
              <button key={label} className={pill(crunch === i)} aria-pressed={crunch === i} onClick={() => {
                  setCrunch(i)
                  if (i > 0) say('crunch')
                }}>
                {label}
              </button>
            ))}
          </div>
        </fieldset>
      </div>

      <div className="reveal mt-8 flex flex-wrap gap-2" style={d(4)}>
        <button onClick={save} disabled={busy} className="rounded-full bg-[var(--fg)] px-5 py-2.5 text-sm font-black text-[var(--bg)] transition hover:opacity-90 disabled:opacity-50">
          ↓ {c.save}
        </button>
        {canShare && (
          <button onClick={share} disabled={busy} className={pill(false)}>
            ↗ {c.share}
          </button>
        )}
      </div>
    </Scene>
  )
}
