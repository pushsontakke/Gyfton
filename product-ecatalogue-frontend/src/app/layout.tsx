import type { Metadata, Viewport } from 'next';
import { DM_Sans, Sora } from 'next/font/google';
import { Toaster } from 'sonner';
import { QueryProvider } from '@/providers';
import './globals.css';

const dmSans = DM_Sans({
  subsets: ['latin'],
  display: 'swap',
  variable: '--font-sans',
  weight: ['400', '500', '600', '700'],
});

const sora = Sora({
  subsets: ['latin'],
  display: 'swap',
  variable: '--font-display',
  weight: ['400', '500', '600', '700', '800'],
});

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000'),
  title: {
    default: 'Gyfton - Corporate Gifting & Product Solutions',
    template: '%s | Gyfton',
  },
  description:
    'Premium corporate gifting platform offering quality products and customized gifting solutions for businesses. Trusted by 10K+ companies across India.',
  keywords: [
    'corporate gifting',
    'corporate gifts',
    'employee rewards',
    'business gifts',
    'bulk gifting',
    'corporate products',
    'employee recognition',
    'client gifts',
  ],
  authors: [{ name: 'Gyfton' }],
  creator: 'Gyfton',
  openGraph: {
    type: 'website',
    locale: 'en_IN',
    url: '/',
    siteName: 'Gyfton',
    title: 'Gyfton - Corporate Gifting & Product Solutions',
    description:
      'Premium corporate gifting platform offering quality products and customized gifting solutions for businesses.',
    images: [
      {
        url: '/og-image.png',
        width: 1200,
        height: 630,
        alt: 'Gyfton - Corporate Gifting Platform',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Gyfton - Corporate Gifting & Product Solutions',
    description:
      'Premium corporate gifting platform for businesses. Quality products & customized solutions.',
    images: ['/og-image.png'],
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
  manifest: '/manifest.json',
  icons: {
    icon: '/favicon.ico',
    shortcut: '/favicon-16x16.png',
    apple: '/apple-touch-icon.png',
  },
};

export const viewport: Viewport = {
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#c026d3' },
    { media: '(prefers-color-scheme: dark)', color: '#a21caf' },
  ],
  width: 'device-width',
  initialScale: 1,
  maximumScale: 5,
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className={`${dmSans.variable} ${sora.variable}`}>
      <body className="min-h-screen bg-background font-sans antialiased">
        <QueryProvider>
          {children}
        </QueryProvider>
        <Toaster
          position="top-right"
          toastOptions={{
            style: {
              background: 'white',
              border: '1px solid #e2e8f0',
              borderRadius: '0.75rem',
            },
            classNames: {
              success: 'border-green-200 bg-green-50',
              error: 'border-red-200 bg-red-50',
            },
          }}
        />
      </body>
    </html>
  );
}
