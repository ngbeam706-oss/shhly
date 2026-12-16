import { Link } from 'react-router-dom';
import { Clock } from 'lucide-react';
import { Logo } from '@/components/Logo';

interface ExpiredRoomProps {
  slug?: string;
}

export function ExpiredRoom({ slug }: ExpiredRoomProps) {
  return (
    <div className="flex min-h-[100dvh] flex-col items-center justify-center bg-[#09090B] px-4 text-center">
      <div className="w-full max-w-md rounded-[20px] border border-[#2B2B35] bg-[#18181F] p-6 shadow-2xl sm:p-8">
        <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-[20px] border border-[#2B2B35] bg-[#20202A]">
          <Logo variant="icon" to="" className="h-10 w-10 opacity-85" />
        </div>

        <div className="mx-auto mb-3 inline-flex items-center gap-1.5 rounded-full bg-[#EF4444]/15 px-3 py-1 text-xs font-semibold text-[#EF4444]">
          <Clock className="h-3.5 w-3.5" aria-hidden="true" />
          <span>24-Hour Limit Reached</span>
        </div>

        <h1 className="text-2xl font-bold text-[#FAFAFA]">This room has expired.</h1>
        <p className="mt-2 text-sm leading-relaxed text-[#A1A1AA]">
          {slug ? (
            <>
              <span className="font-semibold text-[#FAFAFA]">#{slug}</span> has
              reached its 24-hour limit and is no longer available.
            </>
          ) : (
            'The conversation has reached its 24-hour limit.'
          )}
        </p>

        <Link
          to="/"
          className="bg-cta-gradient mt-6 inline-flex min-h-11 w-full items-center justify-center rounded-[12px] px-5 text-sm font-semibold text-[#FAFAFA] transition-all hover:brightness-110"
        >
          Back to Shhly
        </Link>
      </div>
    </div>
  );
}
