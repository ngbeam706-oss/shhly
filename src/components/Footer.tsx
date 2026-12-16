import { Link } from 'react-router-dom';
import { Logo } from '@/components/Logo';

export function Footer() {
  const year = new Date().getFullYear();

  return (
    <footer className="border-t border-[#2B2B35] bg-[#111116]">
      <div className="mx-auto flex max-w-6xl flex-col gap-6 px-4 py-10 sm:px-6 md:flex-row md:items-center md:justify-between">
        <div className="space-y-2">
          <Logo variant="compact" />
          <p className="text-sm font-medium text-[#C4B5FD]">Say less. Share freely.</p>
          <p className="text-xs text-[#71717A]">
            Made for conversations that don&apos;t need to last forever.
          </p>
        </div>

        <div className="flex flex-col gap-4 md:items-end">
          <nav
            aria-label="Footer navigation"
            className="flex flex-wrap items-center gap-x-5 gap-y-2 text-[13px] text-[#A1A1AA]"
          >
            <Link to="/about" className="py-1 transition-colors hover:text-[#FAFAFA]">
              About
            </Link>
            <Link to="/privacy" className="py-1 transition-colors hover:text-[#FAFAFA]">
              Privacy Policy
            </Link>
            <Link to="/terms" className="py-1 transition-colors hover:text-[#FAFAFA]">
              Terms of Service
            </Link>
            <Link to="/contact" className="py-1 transition-colors hover:text-[#FAFAFA]">
              Contact
            </Link>
          </nav>

          <p className="text-xs text-[#71717A]">
            &copy; {year} Shhly. All rights reserved.
          </p>
        </div>
      </div>
    </footer>
  );
}
