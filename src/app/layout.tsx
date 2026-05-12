import type { Metadata, Viewport } from 'next'
import { Fraunces, Inter, JetBrains_Mono, Caveat } from 'next/font/google'
import './globals.css'
import { Nav } from '@/components/Nav'
import { Footer } from '@/components/Footer'
import { TRPCProvider } from '@/components/TRPCProvider'

const fraunces = Fraunces({
  variable: '--font-fraunces',
  subsets: ['latin'],
  weight: ['400', '500', '600', '700', '900'],
  axes: ['opsz'],
})

const inter = Inter({
  variable: '--font-inter',
  subsets: ['latin'],
  weight: ['300', '400', '500', '600', '700'],
})

const jetbrains = JetBrains_Mono({
  variable: '--font-jetbrains',
  subsets: ['latin'],
  weight: ['400', '500', '600'],
})

const caveat = Caveat({
  variable: '--font-caveat',
  subsets: ['latin'],
  weight: ['400', '600'],
})

export const metadata: Metadata = {
  title: {
    default: 'Brewhaus — A marketplace for specialty coffee',
    template: '%s · Brewhaus',
  },
  description:
    'Single-origin coffees and curated equipment from independent roasters across Romania and Europe. AI-powered taste matching, live auctions, hand-picked collections.',
  metadataBase: new URL('https://brewhaus.icelegends.cloud'),
  openGraph: {
    title: 'Brewhaus',
    description: 'A marketplace for specialty coffee',
    url: 'https://brewhaus.icelegends.cloud',
    siteName: 'Brewhaus',
    locale: 'en_US',
    type: 'website',
  },
}

export const viewport: Viewport = {
  themeColor: '#FAF6EE',
  colorScheme: 'light',
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className={`${fraunces.variable} ${inter.variable} ${jetbrains.variable} ${caveat.variable}`}>
        <TRPCProvider>
          <Nav />
          <main className="relative z-10 min-h-[calc(100vh-56px)]">{children}</main>
          <Footer />
        </TRPCProvider>
      </body>
    </html>
  )
}
