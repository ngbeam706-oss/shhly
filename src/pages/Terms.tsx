import { Navbar } from '@/components/Navbar';
import { Footer } from '@/components/Footer';

export function Terms() {
  return (
    <div className="flex min-h-[100dvh] flex-col bg-[#09090B]">
      <Navbar />

      <main className="mx-auto w-full max-w-3xl flex-1 px-4 py-12 sm:px-6 sm:py-16">
        <h1 className="text-3xl font-bold text-[#FAFAFA]">Terms of Service</h1>
        <p className="mt-2 text-sm text-[#71717A]">Effective: December 2026</p>

        <div className="mt-8 space-y-6 rounded-[16px] border border-[#2B2B35] bg-[#18181F] p-6 text-sm leading-relaxed text-[#A1A1AA]">
          <section>
            <h2 className="text-base font-bold text-[#FAFAFA]">1. Acceptable Use</h2>
            <p className="mt-2">
              You agree not to use Shhly for unlawful activity, harassment,
              spam, automated flooding, or distributing malicious content.
              Rate limits and automated abuse protections are enforced on room
              creation and messaging.
            </p>
          </section>

          <section>
            <h2 className="text-base font-bold text-[#FAFAFA]">2. Temporary Nature of Service</h2>
            <p className="mt-2">
              All rooms automatically expire 24 hours after creation. Shhly is
              not a permanent archive and does not guarantee message delivery or
              retention beyond the room&apos;s lifetime.
            </p>
          </section>

          <section>
            <h2 className="text-base font-bold text-[#FAFAFA]">3. No Sensitive Data</h2>
            <p className="mt-2">
              Do not share passwords, financial credentials, medical records, or
              confidential business secrets in public link-accessible rooms.
            </p>
          </section>

          <section>
            <h2 className="text-base font-bold text-[#FAFAFA]">4. Service Availability</h2>
            <p className="mt-2">
              Shhly is provided &ldquo;as is&rdquo; without warranties of any
              kind. We may modify, suspend, or terminate rooms that violate these
              terms.
            </p>
          </section>
        </div>
      </main>

      <Footer />
    </div>
  );
}
