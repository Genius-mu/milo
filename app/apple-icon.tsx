import { ImageResponse } from 'next/og'
import { readFile } from 'node:fs/promises'
import { join } from 'node:path'

// Home-screen icon on iPhone and iPad (iOS rounds the corners itself).
export const size = { width: 180, height: 180 }
export const contentType = 'image/png'

const anton = await readFile(join(process.cwd(), 'node_modules/@fontsource/anton/files/anton-latin-400-normal.woff'))

export default function AppleIcon() {
  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          background: '#0b7a3d',
          color: '#ffffff',
          fontFamily: 'Anton',
          fontSize: 64,
          letterSpacing: 1,
        }}
      >
        MILO
      </div>
    ),
    { ...size, fonts: [{ name: 'Anton', data: anton, style: 'normal', weight: 400 }] },
  )
}
