import type { Metadata } from 'next'
import { Cormorant_Garamond, Archivo } from 'next/font/google'
import './globals.css'
import { ThemeScript } from '@/components/ThemeScript'
import { Nav } from '@/components/Nav'
import { Footer } from '@/components/Footer'
import { HeaderScripts } from '@/components/HeaderScripts'
import { getSettings, getCategories } from '@/lib/cms'

// Canonical public URL — used for absolute metadata (Open Graph, sitemap, robots).
// Set NEXT_PUBLIC_SITE_URL in the environment to the live domain.
const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL ?? 'https://anuppaulmfiap.com').replace(/\/+$/, '')

const cormorant = Cormorant_Garamond({
  subsets: ['latin'],
  weight: ['300', '400'],
  variable: '--font-cormorant',
  display: 'swap',
})

const archivo = Archivo({
  subsets: ['latin'],
  weight: ['300', '400', '900'],
  variable: '--font-archivo',
  display: 'swap',
})

// Site-wide SEO title/description come from the CMS (Site Content → Scripts & SEO)
// via getSettings(), falling back to bundled defaults. Individual pages (e.g.
// /about, /work/[slug]) can still override with their own metadata export.
export async function generateMetadata(): Promise<Metadata> {
  const { seo } = await getSettings()
  return {
    metadataBase: new URL(SITE_URL),
    title: seo.title,
    description: seo.description,
    openGraph: {
      title: seo.title,
      description: seo.description,
      type: 'website',
      url: SITE_URL,
      // Absolute so social scrapers resolve it regardless of request host.
      // Default share image; replace with a dedicated 1200×630 export when available.
      images: [`${SITE_URL}/images/the-figure/01.jpg`],
    },
  }
}

export default async function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const [settings, categories] = await Promise.all([getSettings(), getCategories()])
  const workLinks = categories.map((c) => ({
    href: `/work/${c.slug}`,
    label: c.title,
  }))

  return (
    <html lang="en" className={`${cormorant.variable} ${archivo.variable}`}>
      <head>
        <ThemeScript />
      </head>
      <body>
        {/* Owner-controlled analytics/verification from the CMS; empty by default. */}
        <HeaderScripts html={settings.headerScripts} />
        <Nav
          wordmark={settings.nav.wordmark}
          email={settings.nav.email}
          workLinks={workLinks}
        />
        <main className="pt-16">{children}</main>
        <Footer footer={settings.footer} />
      </body>
    </html>
  )
}
