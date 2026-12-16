import { Link } from 'react-router-dom';
import { AlertTriangle, RefreshCw } from 'lucide-react';

interface ErrorStateProps {
  title?: string;
  description?: string;
  onRetry?: () => void;
}

export function ErrorState({
  title = 'Something went wrong.',
  description = 'Please try again in a moment.',
  onRetry,
}: ErrorStateProps) {
  return (
    <div className="flex min-h-[100dvh] flex-col items-center justify-center bg-[#09090B] px-4 text-center">
      <div className="w-full max-w-md rounded-[20px] border border-[#2B2B35] bg-[#18181F] p-6 sm:p-8">
        <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-[#EF4444]/15 text-[#EF4444]">
          <AlertTriangle className="h-6 w-6" aria-hidden="true" />
        </div>
        <h1 className="text-xl font-bold text-[#FAFAFA]">{title}</h1>
        <p className="mt-2 text-sm leading-relaxed text-[#A1A1AA]">{description}</p>

        <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:justify-center">
          {onRetry && (
            <button
              type="button"
              onClick={onRetry}
              className="bg-cta-gradient inline-flex min-h-11 cursor-pointer items-center justify-center gap-2 rounded-[12px] px-5 py-2.5 text-sm font-semibold text-[#FAFAFA] transition-all hover:brightness-110"
            >
              <RefreshCw className="h-4 w-4" aria-hidden="true" />
              <span>Try Again</span>
            </button>
          )}
          <Link
            to="/"
            className="inline-flex min-h-11 items-center justify-center rounded-[12px] border border-[#2B2B35] px-5 py-2.5 text-sm font-semibold text-[#FAFAFA] transition-colors hover:bg-[#20202A]"
          >
            Back to Shhly
          </Link>
        </div>
      </div>
    </div>
  );
}
