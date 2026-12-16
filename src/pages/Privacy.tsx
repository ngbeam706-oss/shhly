import { Navbar } from '@/components/Navbar';
import { Footer } from '@/components/Footer';

export function Privacy() {
  return (
    <div className="flex min-h-[100dvh] flex-col bg-[#09090B]">
      <Navbar />

      <main className="mx-auto w-full max-w-3xl flex-1 px-4 py-12 sm:px-6 sm:py-16">
        <h1 className="text-3xl font-bold text-[#FAFAFA]">Privacy Policy</h1>
        <p className="mt-2 text-sm text-[#71717A]">Effective: December 2026</p>

        <div className="mt-8 space-y-6 rounded-[16px] border border-[#2B2B35] bg-[#18181F] p-6 text-sm leading-relaxed text-[#A1A1AA]">
          <section>
            <h2 className="text-base font-bold text-[#FAFAFA]">1. What We Collect</h2>
            <p className="mt-2">
              Shhly does not require registration, email addresses, or user
              profiles. When you open a room, we store a random room-scoped
              participant token hash, your assigned anonymous display name, and
              the text messages you send during the room&apos;s active lifetime.
            </p>
          </section>

          <section>
            <h2 className="text-base font-bold text-[#FAFAFA]">2. Room Link Access</h2>
            <p className="mt-2">
              Rooms use link-based access. Anyone who possesses an active room
              link (for example, <code className="text-[#C4B5FD]">shhly.in/friends</code>)
              can join and read messages in that room. Do not use predictable room
              names for sensitive conversations.
            </p>
          </section>

          <section>
            <h2 className="text-base font-bold text-[#FAFAFA]">3. Message Storage &amp; 24-Hour Expiry</h2>
            <p className="mt-2">
              Messages are stored in our database during the room&apos;s 24-hour
              lifetime and are not end-to-end encrypted. Every room expires
              exactly 24 hours after creation. Expired rooms reject new joins and
              messages immediately, and scheduled server cleanup deletes room
              messages and membership records. Expired slugs are temporarily
              tombstoned so old links cannot silently recreate a new room.
            </p>
          </section>

          <section>
            <h2 className="text-base font-bold text-[#FAFAFA]">4. Infrastructure Logs &amp; Backups</h2>
            <p className="mt-2">
              Like most web services, our hosting and database providers may
              temporarily process technical metadata (such as connection
              timestamps, rate-limiting hashes, and operational error logs) for
              reliability and abuse prevention. Database backups may retain
              snapshots according to infrastructure retention schedules outside
              the immediate 24-hour room cleanup.
            </p>
          </section>

          <section>
            <h2 className="text-base font-bold text-[#FAFAFA]">5. Abuse Reporting &amp; Contact</h2>
            <p className="mt-2">
              To report abuse or ask privacy questions, please visit our{' '}
              <a href="/contact" className="text-[#C4B5FD] underline underline-offset-2">
                Contact page
              </a>
              .
            </p>
          </section>
        </div>
      </main>

      <Footer />
    </div>
  );
}
