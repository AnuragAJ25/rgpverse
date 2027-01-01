import type { Metadata } from 'next';
import { Space_Grotesk, Inter } from 'next/font/google';
import { Toaster } from 'sonner';
import { SITE_URL } from '@/lib/site-config';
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

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: 'LNCT Mid-Sem Question Paper Bank | RGPVERSE',
    template: '%s | RGPVERSE',
  },
  description:
    'Access LNCT Bhopal Mid-Sem question papers under RGPV University. Browse B.Tech question papers by academic year, branch, semester and subject. Find Mid-Sem 1 and Mid-Sem 2 papers on RGPVERSE.',
  keywords: [
    'RGPV Question Paper',
    'LNCT Mid-Sem Question Paper',
    'RGPV Mid Sem Question Paper',
    'LNCT Question Paper Bank',
    'RGPV Previous Year Question Papers',
    'RGPV BTech Question Papers',
    'LNCT Bhopal Previous Year Papers',
    'RGPV Mid Sem 1 Question Paper',
    'RGPV Mid Sem 2 Question Paper',
    'RGPV CSE Question Papers',
    'RGPV AIML Question Papers',
    'RGPV AIDS Question Papers',
    'RGPV Data Science Question Papers',
    'RGPV ECE Question Papers',
    'RGPV Engineering Question Papers',
    'RGPV Semester Wise Question Papers',
    'RGPV Branch Wise Question Papers',
    'RGPVERSE',
  ],
  alternates: {
    canonical: `${SITE_URL}/`,
  },
  openGraph: {
    type: 'website',
    locale: 'en_IN',
    url: `${SITE_URL}/`,
    siteName: 'RGPVERSE',
    title: 'LNCT Mid-Sem Question Paper Bank | RGPVERSE',
    description:
      'Access LNCT Bhopal Mid-Sem question papers under RGPV University. Browse B.Tech question papers by academic year, branch, semester and subject.',
    images: [
      {
        url: `${SITE_URL}/rgpverse-logo.jpeg`,
        width: 1600,
        height: 534,
        alt: 'RGPVERSE - Your Academic Universe',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'LNCT Mid-Sem Question Paper Bank | RGPVERSE',
    description:
      'Access LNCT Bhopal Mid-Sem question papers under RGPV University. Browse B.Tech Mid-Sem 1 and Mid-Sem 2 papers on RGPVERSE.',
    images: [`${SITE_URL}/rgpverse-logo.jpeg`],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-image-preview': 'large',
      'max-snippet': -1,
    },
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
