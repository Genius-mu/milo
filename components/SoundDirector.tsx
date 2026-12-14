'use client'

import { useEffect } from 'react'
import { immersion } from '@/lib/immersion'
import { scrollState } from '@/lib/scrollState'
import { buzz, isSoundOn, sfx } from '@/lib/sound'

/**
 * Listens to the story and plays the matching sound:
 * lid pop and pour in The Pour, spoon clinks while stirring, a gloop at each dive,
 * a chime per Activ-Go orb, a whoosh as the globe turns, and the builder's sounds.
 * Does nothing while sound is off.
 */
export default function SoundDirector() {
  useEffect(() => {
    let raf = 0
    let last = performance.now()
    let prevPour = 0
    let prevVeil = 0
    let prevAg = -1
    let prevWorld = -1
    let stirPhase = 0

    const loop = (now: number) => {
      const dt = Math.min(0.1, (now - last) / 1000)
      last = now
      const S = scrollState.sections
      if (isSoundOn()) {
        const pour = S.pour.pin
        if (prevPour < 0.03 && pour >= 0.03) sfx.pop()
        if (prevPour < 0.12 && pour >= 0.12) sfx.pour(scrollState.videoFound.pour ? 1.2 : 1.8)

        if (prevVeil < 0.5 && immersion.veil >= 0.5) {
          sfx.gloop()
          buzz(18)
        }

        if (immersion.inDrink && S.activgo.w > 0.5) {
          if (S.activgo.step !== prevAg) sfx.chime(S.activgo.step)
          prevAg = S.activgo.step
        } else prevAg = -1

        if (S.world.w > 0.5) {
          if (prevWorld !== -1 && S.world.step !== prevWorld) sfx.whoosh()
          prevWorld = S.world.step
        } else prevWorld = -1

        // a clink for every turn of the spoon
        if (immersion.stir > 0.5) {
          stirPhase += Math.abs(immersion.spin) * dt
          if (stirPhase > Math.PI * 1.4) {
            stirPhase = 0
            sfx.clink(0.95 + Math.random() * 0.1)
          }
        }
        prevPour = pour
        prevVeil = immersion.veil
      } else {
        prevPour = S.pour.pin
        prevVeil = immersion.veil
      }
      raf = requestAnimationFrame(loop)
    }
    raf = requestAnimationFrame(loop)

    const onSwish = () => {
      sfx.swish()
      buzz([10, 30, 10])
    }
    const onBuild = (e: Event) => {
      const kind = (e as CustomEvent<string>).detail
      if (kind === 'ice') sfx.ice()
      else if (kind === 'crunch') {
        sfx.crunch()
        buzz(12)
      } else if (kind === 'hot') sfx.clink(0.8)
      else if (kind === 'spoon') sfx.pour(0.35)
    }
    window.addEventListener('milo:swish', onSwish)
    window.addEventListener('milo:build', onBuild)
    return () => {
      cancelAnimationFrame(raf)
      window.removeEventListener('milo:swish', onSwish)
      window.removeEventListener('milo:build', onBuild)
    }
  }, [])
  return null
}
