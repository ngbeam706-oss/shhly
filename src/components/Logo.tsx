import { Link } from 'react-router-dom';

interface LogoProps {
  variant?: 'full' | 'compact' | 'icon';
  to?: string;
  className?: string;
}

export function Logo({ variant = 'full', to = '/', className = '' }: LogoProps) {
  const content =
    variant === 'icon' ? (
      <img
        src="/shhly-icon.png"
        alt="Shhly"
        className={`h-8 w-8 object-contain select-none ${className}`}
      />
    ) : variant === 'compact' ? (
      <div className={`inline-flex items-center gap-2 ${className}`}>
        <img
          src="/shhly-icon.png"
          alt=""
          aria-hidden="true"
          className="h-7 w-7 object-contain select-none"
        />
        <span className="text-lg font-bold tracking-tight text-[#FAFAFA]">Shhly</span>
      </div>
    ) : (
      <img
        src="/shhly-logo-transparent.png"
        alt="Shhly"
        className={`h-9 w-auto object-contain select-none sm:h-10 ${className}`}
      />
    );

  if (!to) return content;

  return (
    <Link
      to={to}
      aria-label="Shhly Home"
      className="inline-flex items-center rounded-[8px] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#8B5CF6]"
    >
      {content}
    </Link>
  );
}
