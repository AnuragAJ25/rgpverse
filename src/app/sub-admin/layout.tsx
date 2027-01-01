import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Sub-Admin Portal',
  robots: {
    index: false,
    follow: false,
  },
};

export default function SubAdminRootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
