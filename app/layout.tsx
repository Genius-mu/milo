import type { Metadata, Viewport } from 'next'
import '@fontsource/anton/400.css'
import '@fontsource-variable/inter/index.css'
import './globals.css'

export const metadata: Metadata = {
  title: 'MILO — Energy to go further (concept)',
  description: 'An unofficial 3D concept site for MILO by Mustapha Adegbite. Not affiliated with Nestlé.',
  // Keep the concept off search engines until Nestlé approves it.
  robots: { index: false, follow: false },
}

export const viewport: Viewport = {
  themeColor: '#064a25',
  width: 'device-width',
  initialScale: 1,
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" data-theme="green">
      <body>{children}</body>
    </html>
  )
}
