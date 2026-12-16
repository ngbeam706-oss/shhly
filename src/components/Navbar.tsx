import { Link, useLocation } from 'react-router-dom';
import { Logo } from '@/components/Logo';

export function Navbar() {
  const { pathname } = useLocation();

  const linkClass = (path: string) =>
    `inline-flex min-h-11 items-center rounded-[8px] px-3 text-sm font-medium transition-colors ${
      pathname === path
        ? 'text-[#FAFAFA] bg-[#20202A]'
        : 'text-[#A1A1AA] hover:text-[#FAFAFA] hover:bg-[#18181F]'
    }`;

  return (
    <header className="sticky top-0 z-30 border-b border-[#2B2B35] bg-[#111116]/90 backdrop-blur-md">
      <div className="mx-auto flex h-[64px] max-w-6xl items-center justify-between px-4 sm:h-[72px] sm:px-6">
        <Logo variant="full" />

        <nav aria-label="Primary navigation" className="flex items-center gap-1 sm:gap-2">
          <Link to="/about" className={linkClass('/about')}>
            About
          </Link>
          <Link to="/privacy" className={linkClass('/privacy')}>
            Privacy
          </Link>
        </nav>
      </div>
    </header>
  );
}
