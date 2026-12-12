import { ImageResponse } from 'next/og'
import { readFile } from 'node:fs/promises'
import { join } from 'node:path'

// The picture shown when the link is shared (Open Graph and X/Twitter cards).
export const alt = 'MILO: Energy to go further. An unofficial concept.'
export const size = { width: 1200, height: 630 }
export const contentType = 'image/png'

const anton = await readFile(join(process.cwd(), 'node_modules/@fontsource/anton/files/anton-latin-400-normal.woff'))

export default function OpengraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          padding: '64px 80px',
          color: '#ffffff',
          fontFamily: 'Anton',
          background: 'radial-gradient(circle at 78% 40%, #0b7a3d 0%, #064a25 62%)',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <div style={{ fontSize: 44, letterSpacing: 2 }}>MILO</div>
          <div
            style={{
              display: 'flex',
              fontSize: 22,
              letterSpacing: 4,
              padding: '10px 22px',
              borderRadius: 999,
              border: '2px solid rgba(255,255,255,0.35)',
              color: 'rgba(255,255,255,0.85)',
            }}
          >
            UNOFFICIAL CONCEPT
          </div>
        </div>
        <div style={{ display: 'flex', flexDirection: 'column' }}>
          <div style={{ fontSize: 30, letterSpacing: 6, color: '#f2b632' }}>SINCE 1934</div>
          <div style={{ fontSize: 150, lineHeight: 0.95, marginTop: 12 }}>ENERGY TO</div>
          <div style={{ fontSize: 150, lineHeight: 0.95 }}>GO FURTHER</div>
        </div>
      </div>
    ),
    {
      ...size,
      fonts: [{ name: 'Anton', data: anton, style: 'normal', weight: 400 }],
    },
  )
}
