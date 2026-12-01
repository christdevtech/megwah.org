import type { Metadata } from 'next'
import { Plus_Jakarta_Sans } from 'next/font/google'
import { GeistMono } from 'geist/font/mono'
import { draftMode } from 'next/headers'
import React from 'react'

import type { Media } from '@/payload-types'
import { AdminBar } from '@/components/AdminBar'
import { FloatingWhatsappButton } from '@/components/megwah/FloatingWhatsappButton'
import { Footer } from '@/Footer/Component'
import { Header } from '@/Header/Component'
import { Providers } from '@/providers'
import { InitTheme } from '@/providers/Theme/InitTheme'
import { getCachedGlobal } from '@/utilities/getGlobals'
import { getMediaUrl } from '@/utilities/getMediaUrl'
import { getServerSideURL } from '@/utilities/getURL'
import { mergeOpenGraph } from '@/utilities/mergeOpenGraph'
import { cn } from '@/utilities/ui'

import './globals.css'

const displaySans = Plus_Jakarta_Sans({
  subsets: ['latin'],
  variable: '--font-display-sans',
  display: 'swap',
  weight: ['400', '500', '600', '700', '800'],
})

export const dynamic = 'force-dynamic'

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const [{ isEnabled }, siteSettings] = await Promise.all([
    draftMode(),
    getCachedGlobal('site-settings', 1)(),
  ])

  const faviconMedia =
    siteSettings?.favicon && typeof siteSettings.favicon === 'object'
      ? (siteSettings.favicon as Media)
      : siteSettings?.logo && typeof siteSettings.logo === 'object'
        ? (siteSettings.logo as Media)
        : null

  const faviconHref = faviconMedia?.url
    ? getMediaUrl(faviconMedia.url, faviconMedia.updatedAt)
    : '/api/favicon'
  const faviconType = faviconMedia?.mimeType || undefined

  return (
    <html
      className={cn(displaySans.variable, GeistMono.variable)}
      lang="en"
      suppressHydrationWarning
    >
      <head>
        <InitTheme />
        <link href={faviconHref} rel="icon" type={faviconType} />
        <link href={faviconHref} rel="apple-touch-icon" />
      </head>
      <body>
        <Providers>
          <AdminBar
            adminBarProps={{
              preview: isEnabled,
            }}
          />

          <Header />
          <main className="flex-1">{children}</main>
          <Footer />
          <FloatingWhatsappButton siteSettings={siteSettings} />
        </Providers>
      </body>
    </html>
  )
}

export const metadata: Metadata = {
  metadataBase: new URL(getServerSideURL()),
  openGraph: mergeOpenGraph(),
  twitter: {
    card: 'summary_large_image',
  },
}
