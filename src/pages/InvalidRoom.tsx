import { Link } from 'react-router-dom';
import { Link2Off } from 'lucide-react';

export function InvalidRoom() {
  return (
    <div className="flex min-h-[100dvh] flex-col items-center justify-center bg-[#09090B] px-4 text-center">
      <div className="w-full max-w-md rounded-[20px] border border-[#2B2B35] bg-[#18181F] p-6 shadow-2xl sm:p-8">
        <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-[#20202A] text-[#A78BFA]">
          <Link2Off className="h-6 w-6" aria-hidden="true" />
        </div>

        <h1 className="text-2xl font-bold text-[#FAFAFA]">
          This room link isn&apos;t valid.
        </h1>
        <p className="mt-2 text-sm leading-relaxed text-[#A1A1AA]">
          Room names must be 3–40 characters using lowercase letters, numbers,
          and hyphens only.
        </p>

        <Link
          to="/"
          className="bg-cta-gradient mt-6 inline-flex min-h-11 w-full items-center justify-center rounded-[12px] px-5 text-sm font-semibold text-[#FAFAFA] transition-all hover:brightness-110"
        >
          Return to Shhly
        </Link>
      </div>
    </div>
  );
}
