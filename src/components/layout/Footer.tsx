import Link from 'next/link';

export function Footer() {
  return (
    <footer className="mt-auto border-t-2 border-[#171717] bg-white">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 py-5 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-[#525252]">
        <p className="font-medium text-center sm:text-left">
          © {new Date().getFullYear()} RGPVERSE — RGPV Question Paper Library.
        </p>

        <div className="flex items-center gap-4">
          <Link href="/about" className="hover:text-[#171717] hover:underline">
            About
          </Link>
          <Link href="/contact" className="hover:text-[#171717] hover:underline">
            Contact
          </Link>
          <Link
            href="/privacy-policy"
            className="hover:text-[#171717] hover:underline"
          >
            Privacy
          </Link>
          <Link
            href="/admin/login"
            className="hover:text-[#171717] underline font-semibold"
          >
            Admin Login
          </Link>
        </div>
      </div>
    </footer>
  );
}
