'use client'

import dynamic from 'next/dynamic'

// The 3D only runs in the browser.
const Stage = dynamic(() => import('./canvas/Stage'), { ssr: false })

export default function StageLoader() {
  return <Stage />
}
