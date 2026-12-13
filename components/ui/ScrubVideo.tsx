'use client'

import { useEffect, useRef, useState } from 'react'
import { scrollState, smooth, type SectionId } from '@/lib/scrollState'

/**
 * Google Flow slot. Drop a clip at /public/media/<name>.mp4 and it replaces
 * the 3D for that scene, scrubbed by scroll. No file = the 3D version plays.
 * The video only starts downloading when its scene is close, so it never
 * slows down the first load. Like the 3D, it fades in only after the previous
 * scene has faded out, and fades out before the next one comes in.
 * Encode with a keyframe on every frame so
 * scrubbing is smooth (see README).
 */
export default function ScrubVideo({ id, src }: { id: SectionId; src: string }) {
  const [found, setFound] = useState(false)
  const [near, setNear] = useState(false)
  const ref = useRef<HTMLVideoElement>(null)
  const wrap = useRef<HTMLDivElement>(null)

  useEffect(() => {
    let alive = true
    fetch(src, { method: 'HEAD' })
      .then((r) => {
        const type = r.headers.get('content-type') || ''
        if (alive && r.ok && type.includes('video')) {
          setFound(true)
          scrollState.videoOverride[id] = true
        }
      })
      .catch(() => {})
    return () => {
      alive = false
      scrollState.videoOverride[id] = false
    }
  }, [id, src])

  // Mount the <video> once the scene is about one screen away.
  useEffect(() => {
    if (!found || near) return
    let raf = 0
    const watch = () => {
      if (scrollState.sections[id].p > 0) setNear(true)
      else raf = requestAnimationFrame(watch)
    }
    raf = requestAnimationFrame(watch)
    return () => cancelAnimationFrame(raf)
  }, [found, near, id])

  useEffect(() => {
    if (!near) return
    let raf = 0
    let cur = 0
    const loop = () => {
      if (wrap.current) wrap.current.style.opacity = smooth(scrollState.sections[id].v).toFixed(3)
      const v = ref.current
      if (v && v.duration) {
        const target = scrollState.sections[id].pin * (v.duration - 0.05)
        cur += (target - cur) * 0.18
        if (Math.abs(v.currentTime - cur) > 0.03) v.currentTime = cur
      }
      raf = requestAnimationFrame(loop)
    }
    raf = requestAnimationFrame(loop)
    return () => cancelAnimationFrame(raf)
  }, [near, id])

  if (!found) return null
  return (
    <div ref={wrap} className="scene-media" style={{ opacity: 0 }}>
      <div className="reveal h-full w-full">
        {near && <video ref={ref} src={src} muted playsInline preload="auto" aria-hidden="true" />}
      </div>
    </div>
  )
}
