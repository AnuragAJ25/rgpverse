import type { Metadata } from 'next';
import { Space_Grotesk, Inter } from 'next/font/google';
import { Toaster } from 'sonner';
import './globals.css';

const spaceGrotesk = Space_Grotesk({
  subsets: ['latin'],
  variable: '--font-space-grotesk',
  display: 'swap',
});

const inter = Inter({
  subsets: ['latin'],
  variable: '--font-inter',
  display: 'swap',
});

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000';

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: 'RGPVERSE — RGPV Question Paper Repository',
    template: '%s | RGPVERSE',
  },
  description:
    'Centralized RGPV Bhopal question paper repository organized by academic year, branch, semester, Mid Sem 1 & Mid Sem 2, and subject. Free public access for all RGPV students.',
  keywords: [
    'RGPV',
    'RGPV Question Papers',
    'RGPV Mid Sem Papers',
    'RGPV Bhopal',
    'Engineering Question Papers',
    'RGPVERSE',
  ],
  openGraph: {
    type: 'website',
    siteName: 'RGPVERSE',
    title: 'RGPVERSE — Your RGPV Question Paper Library',
    description:
      'Find previous RGPV examination papers, prepare smarter, and contribute to your academic community.',
  },
  robots: {
    index: true,
    follow: true,
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${spaceGrotesk.variable} ${inter.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col bg-[#F7F6F2] text-[#171717]">
        {children}
        <Toaster
          position="bottom-right"
          toastOptions={{
            style: {
              border: '2px solid #171717',
              boxShadow: '4px 4px 0px 0px #171717',
              borderRadius: '0.5rem',
              background: '#FFFFFF',
              color: '#171717',
              fontFamily: 'var(--font-inter)',
            },
          }}
        />
      </body>
    </html>
  );
}
