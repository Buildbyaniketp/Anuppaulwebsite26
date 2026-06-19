import type { Metadata } from 'next'
import { Cormorant_Garamond, Archivo } from 'next/font/google'
import './globals.css'
import { ThemeScript } from '@/components/ThemeScript'
import { Nav } from '@/components/Nav'
import { Footer } from '@/components/Footer'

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

export const metadata: Metadata = {
  title: 'Anup Paul — MFIAP, EFIAP, ARPS',
  description:
    'Portfolio of Anup Paul, MFIAP — award-winning artistic photographer based in Kolkata, India. Portraits, people, nature, landscape, fashion.',
  openGraph: {
    title: 'Anup Paul — MFIAP, EFIAP, ARPS',
    description: 'Award-winning artistic photographer based in Kolkata, India.',
    type: 'website',
  },
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en" className={`${cormorant.variable} ${archivo.variable}`}>
      <head>
        <ThemeScript />
      </head>
      <body>
        <Nav />
        <main className="pt-16">{children}</main>
        <Footer />
      </body>
    </html>
  )
}
