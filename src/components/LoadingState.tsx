import { Logo } from '@/components/Logo';

interface LoadingStateProps {
  message?: string;
}

export function LoadingState({ message = 'Opening room...' }: LoadingStateProps) {
  return (
    <div className="flex min-h-[100dvh] flex-col items-center justify-center bg-[#09090B] px-4 text-center">
      <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-[20px] border border-[#2B2B35] bg-[#18181F] shadow-lg">
        <Logo variant="icon" to="" className="h-10 w-10 animate-pulse" />
      </div>
      <p className="text-base font-semibold text-[#FAFAFA]">{message}</p>
      <p className="mt-1 text-sm text-[#71717A]">Preparing your anonymous session</p>
    </div>
  );
}
