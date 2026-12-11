import type { Metadata, Viewport } from 'next'
import { Inter } from 'next/font/google'
import { THEME_SCRIPT } from '@/lib/workspace/theme'
import './globals.css'

const inter = Inter({
  subsets: ['latin'],
  variable: '--font-inter',
  display: 'swap',
})

export const metadata: Metadata = {
  title: {
    default: 'Careers · Divine Acquisition',
    template: '%s | Divine Acquisition Careers',
  },
  description: 'Careers at Divine Acquisition, a custom AI engineering and implementation firm. We seek thinkers who build: AI Solutions Consultant, Applied AI Engineer and Full-Stack Software Engineer.',
  keywords: ['careers', 'Divine Acquisition', 'AI engineering', 'applied AI engineer', 'full-stack software engineer', 'AI solutions consultant', 'agentic systems', 'remote'],
  authors: [{ name: 'Divine Acquisition' }],
  creator: 'Divine Acquisition',
  publisher: 'Divine Acquisition',
  metadataBase: new URL('https://hiring.divineacquisition.io'),
  openGraph: {
    type: 'website',
    locale: 'en_US',
    url: 'https://hiring.divineacquisition.io',
    siteName: 'Divine Acquisition Careers',
    title: 'Careers at Divine Acquisition',
    description: 'The pursuit of intelligence requires exceptional minds. Join a new generation of thinkers, engineers and strategists devoted to advancing enterprise through artificial intelligence.',
    images: [
      {
        url: '/careers/og.png',
        width: 1200,
        height: 630,
        alt: 'Divine Acquisition Careers',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Careers at Divine Acquisition',
    description: 'The pursuit of intelligence requires exceptional minds. We seek thinkers who build.',
    creator: '@maliksannie',
    images: ['/careers/og.png'],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-video-preview': -1,
      'max-image-preview': 'large',
      'max-snippet': -1,
    },
  },
  icons: {
    icon: [
      { url: '/icon.svg', type: 'image/svg+xml' },
      { url: '/favicon-32x32.png', sizes: '32x32', type: 'image/png' },
      { url: '/favicon-16x16.png', sizes: '16x16', type: 'image/png' },
    ],
    apple: [{ url: '/apple-touch-icon.png', sizes: '180x180', type: 'image/png' }],
    shortcut: '/favicon-32x32.png',
  },
  manifest: '/manifest.json',
}

export const viewport: Viewport = {
  themeColor: '#07070b',
  colorScheme: 'dark',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en" className={`${inter.variable} dark`}>
      <head>
        <link rel="preconnect" href="https://fast.wistia.com" />
      </head>
      <body className="bg-ink-950 font-sans">
        <script dangerouslySetInnerHTML={{ __html: THEME_SCRIPT }} />
        {children}
      </body>
    </html>
  )
}
