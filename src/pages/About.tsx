import { Link } from 'react-router-dom';
import { Navbar } from '@/components/Navbar';
import { Footer } from '@/components/Footer';

export function About() {
  return (
    <div className="flex min-h-[100dvh] flex-col bg-[#09090B]">
      <Navbar />

      <main className="mx-auto w-full max-w-3xl flex-1 px-4 py-12 sm:px-6 sm:py-16">
        <h1 className="text-3xl font-bold text-[#FAFAFA]">About Shhly</h1>
        <p className="mt-4 text-base leading-relaxed text-[#A1A1AA]">
          Shhly is a lightweight, temporary, real-time chat application built for
          quick conversations that don&apos;t need a permanent home.
        </p>

        <div className="mt-8 space-y-6 rounded-[16px] border border-[#2B2B35] bg-[#18181F] p-6">
          <section>
            <h2 className="text-lg font-bold text-[#FAFAFA]">Core Principles</h2>
            <ul className="mt-3 list-disc space-y-2 pl-5 text-sm leading-relaxed text-[#A1A1AA]">
              <li>No accounts, logins, or profiles required.</li>
              <li>Instant room creation from any valid URL slug.</li>
              <li>Random anonymous identities scoped to each browser and room.</li>
              <li>Automatic 24-hour room expiration that never resets.</li>
            </ul>
          </section>

          <section>
            <h2 className="text-lg font-bold text-[#FAFAFA]">Open &rarr; Share &rarr; Chat &rarr; Expire</h2>
            <p className="mt-2 text-sm leading-relaxed text-[#A1A1AA]">
              Whether you&apos;re coordinating weekend plans with friends or
              spinning up a quick side-channel with colleagues, Shhly keeps it
              simple and leaves no clutter behind.
            </p>
          </section>
        </div>

        <div className="mt-8">
          <Link
            to="/"
            className="bg-cta-gradient inline-flex min-h-11 items-center rounded-[12px] px-5 text-sm font-semibold text-[#FAFAFA] transition-all hover:brightness-110"
          >
            Open a Room
          </Link>
        </div>
      </main>

      <Footer />
    </div>
  );
}
