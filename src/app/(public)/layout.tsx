import { Navbar } from '@/components/layout/Navbar';
import { Footer } from '@/components/layout/Footer';
import { ContactModalProvider } from '@/components/layout/ContactModalProvider';
import { GoogleAnalytics } from '@/components/analytics/GoogleAnalytics';
import { SocialBarAd } from '@/components/ads/SocialBarAd';

export default function PublicLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <ContactModalProvider>
      <GoogleAnalytics />
      <SocialBarAd />
      <div className="min-h-screen flex flex-col bg-[#F7F6F2] text-[#171717]">
        <Navbar />
        <main className="flex-1">{children}</main>
        <Footer />
      </div>
    </ContactModalProvider>
  );
}
