import type { Metadata, Viewport } from 'next'
import '@fontsource/anton/400.css'
import '@fontsource-variable/inter/index.css'
import './globals.css'

const title = 'MILO — Energy to go further (concept)'
const description = 'An unofficial 3D concept site for MILO by Mustapha Adegbite. Not affiliated with Nestlé.'

export const metadata: Metadata = {
  // Set SITE_URL (e.g. https://milo-concept.example) so share images get absolute links.
  // On Vercel, Next.js falls back to the production URL when this is not set.
  metadataBase: process.env.SITE_URL ? new URL(process.env.SITE_URL) : undefined,
  title,
  description,
  // The share picture comes from app/opengraph-image.tsx.
  openGraph: { title, description, type: 'website', siteName: 'MILO concept' },
  twitter: { card: 'summary_large_image', title, description },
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
