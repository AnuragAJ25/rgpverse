import Link from 'next/link';
import { FileQuestion, Home, Upload } from 'lucide-react';
import { Navbar } from '@/components/layout/Navbar';
import { Footer } from '@/components/layout/Footer';
import { ContactModalProvider } from '@/components/layout/ContactModalProvider';

export default function NotFound() {
  return (
    <ContactModalProvider>
      <div className="min-h-screen flex flex-col bg-[#F7F6F2] text-[#171717]">
        <Navbar />
        <main className="flex-1 flex items-center justify-center p-4">
          <div className="nb-card bg-white p-8 sm:p-10 max-w-lg w-full text-center space-y-5">
            <div className="w-14 h-14 mx-auto bg-[#FFD43B] border-2 border-[#171717] rounded-md shadow-[3px_3px_0px_0px_#171717] flex items-center justify-center">
              <FileQuestion className="w-7 h-7" />
            </div>
            <h1 className="font-heading font-bold text-3xl">404 — Page Not Found</h1>
            <p className="text-sm text-[#525252]">
              The academic branch, semester, or subject you requested could not be
              found or is not active.
            </p>
            <div className="flex flex-wrap justify-center gap-3 pt-2">
              <Link href="/" className="nb-btn bg-[#FFD43B] px-5 py-2.5 text-sm">
                <Home className="w-4 h-4" /> Back to Library
              </Link>
              <Link href="/contribute" className="nb-btn bg-white px-5 py-2.5 text-sm">
                <Upload className="w-4 h-4" /> Contribute a Paper
              </Link>
            </div>
          </div>
        </main>
        <Footer />
      </div>
    </ContactModalProvider>
  );
}
