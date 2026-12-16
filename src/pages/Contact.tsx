import { Mail, ShieldAlert } from 'lucide-react';
import { Navbar } from '@/components/Navbar';
import { Footer } from '@/components/Footer';

export function Contact() {
  return (
    <div className="flex min-h-[100dvh] flex-col bg-[#09090B]">
      <Navbar />

      <main className="mx-auto w-full max-w-3xl flex-1 px-4 py-12 sm:px-6 sm:py-16">
        <h1 className="text-3xl font-bold text-[#FAFAFA]">Contact &amp; Abuse Reporting</h1>
        <p className="mt-3 text-base text-[#A1A1AA]">
          Need help or want to report abusive room activity? Reach out below.
        </p>

        <div className="mt-8 grid gap-5 sm:grid-cols-2">
          <div className="rounded-[16px] border border-[#2B2B35] bg-[#18181F] p-6">
            <div className="mb-3 inline-flex h-10 w-10 items-center justify-center rounded-[12px] bg-[#20202A] text-[#A78BFA]">
              <Mail className="h-5 w-5" aria-hidden="true" />
            </div>
            <h2 className="text-base font-bold text-[#FAFAFA]">General Inquiries</h2>
            <p className="mt-2 text-sm text-[#A1A1AA]">
              Questions, feedback, or privacy requests:
            </p>
            <a
              href="mailto:hello@shhly.in"
              className="mt-3 inline-block text-sm font-semibold text-[#C4B5FD] underline-offset-2 hover:underline"
            >
              hello@shhly.in
            </a>
          </div>

          <div className="rounded-[16px] border border-[#2B2B35] bg-[#18181F] p-6">
            <div className="mb-3 inline-flex h-10 w-10 items-center justify-center rounded-[12px] bg-[#20202A] text-[#EF4444]">
              <ShieldAlert className="h-5 w-5" aria-hidden="true" />
            </div>
            <h2 className="text-base font-bold text-[#FAFAFA]">Report Abuse</h2>
            <p className="mt-2 text-sm text-[#A1A1AA]">
              Include the room URL and a brief description of the issue:
            </p>
            <a
              href="mailto:abuse@shhly.in"
              className="mt-3 inline-block text-sm font-semibold text-[#C4B5FD] underline-offset-2 hover:underline"
            >
              abuse@shhly.in
            </a>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
