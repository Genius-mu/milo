import { ImageResponse } from 'next/og'
import { readFile } from 'node:fs/promises'
import { join } from 'node:path'

// Browser tab icon: a white M on the MILO green.
export const size = { width: 32, height: 32 }
export const contentType = 'image/png'

const anton = await readFile(join(process.cwd(), 'node_modules/@fontsource/anton/files/anton-latin-400-normal.woff'))

export default function Icon() {
  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          borderRadius: 7,
          background: '#0b7a3d',
          color: '#ffffff',
          fontFamily: 'Anton',
          fontSize: 24,
        }}
      >
        M
      </div>
    ),
    { ...size, fonts: [{ name: 'Anton', data: anton, style: 'normal', weight: 400 }] },
  )
}
