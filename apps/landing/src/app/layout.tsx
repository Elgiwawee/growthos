import type { Metadata, Viewport } from 'next';
import type { ReactNode } from 'react';
import './globals.css';

export const metadata: Metadata = {
  title: 'GrowthOS AI — Accelerate your business growth',
  description:
    'Identify opportunities. Diagnose growth gaps. A workspace where AI agents handle your business issues, work as your PA/VA.',
  icons: {
    icon: [
      { url: '/favicon-32.png', sizes: '32x32', type: 'image/png' },
      { url: '/favicon-192.png', sizes: '192x192', type: 'image/png' },
      { url: '/favicon.png', sizes: '512x512', type: 'image/png' },
    ],
    apple: '/apple-touch-icon.png',
  },
  openGraph: {
    title: 'GrowthOS AI — Accelerate your business growth',
    description:
      'Identify opportunities. Diagnose growth gaps. A workspace where AI agents handle your business issues, work as your PA/VA.',
    type: 'website',
    images: ['/brand/growthos-icon.png'],
  },
};

export const viewport: Viewport = {
  themeColor: '#b4ede7',
  width: 'device-width',
  initialScale: 1,
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en-GB">
      <body>
        <a className="skip-link" href="#main">
          Skip to content
        </a>
        {children}
      </body>
    </html>
  );
}
