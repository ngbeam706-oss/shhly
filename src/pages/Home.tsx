import { Link2, Users, Clock, ShieldCheck, Check, Info, ArrowUp } from 'lucide-react';
import { Navbar } from '@/components/Navbar';
import { Footer } from '@/components/Footer';
import { RoomInput } from '@/components/RoomInput';
import { HeroPreview } from '@/components/landing/HeroPreview';
import { FeatureBento } from '@/components/landing/FeatureBento';
import { UseCases } from '@/components/landing/UseCases';
import { FaqAccordion } from '@/components/landing/FaqAccordion';

const STEPS = [
  {
    num: '01',
    icon: Link2,
    title: 'Create a Room',
    description: 'Choose any available room name and open its link.',
  },
  {
    num: '02',
    icon: Users,
    title: 'Share & Chat',
    description:
      'Share the link with friends or colleagues. Everyone gets an anonymous identity.',
  },
  {
    num: '03',
    icon: Clock,
    title: 'Automatically Expire',
    description:
      'The room and its messages are scheduled to expire 24 hours after creation.',
  },
];

const HIGHLIGHTS = [
  { label: '0 Accounts', sub: 'No login or signup' },
  { label: '24h Burn Timer', sub: 'Never resets' },
  { label: '1,000 Lines', sub: 'Code & text drops' },
  { label: 'Random Masks', sub: 'Per-room identity' },
];

export function Home() {
  function scrollToHero() {
    window.scrollTo({ top: 0, behavior: 'smooth' });
    window.setTimeout(() => {
      document.getElementById('room-slug-input')?.focus();
    }, 350);
  }

  return (
    <div className="flex min-h-[100dvh] flex-col bg-[#09090B]">
      <Navbar />

      <main className="flex-1">
        {/* Hero Section */}
        <section className="relative overflow-hidden px-4 pt-12 pb-16 sm:px-6 sm:pt-20 sm:pb-24">
          {/* Subtle grid + violet radial glow */}
          <div
            aria-hidden="true"
            className="bg-vault-grid pointer-events-none absolute inset-0 opacity-45 [mask-image:radial-gradient(ellipse_at_center,black_20%,transparent_75%)]"
          />
          <div
            aria-hidden="true"
            className="bg-hero-glow pointer-events-none absolute top-0 left-1/2 h-[520px] w-[780px] -translate-x-1/2 -translate-y-1/4 rounded-full"
          />

          <div className="relative mx-auto flex max-w-4xl flex-col items-center text-center">
            <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-[#2B2B35] bg-[#18181F]/90 px-3.5 py-1.5 text-xs font-medium text-[#C4B5FD]">
              <span className="h-2 w-2 rounded-full bg-[#22C55E]" aria-hidden="true" />
              <span>No accounts &bull; Self-destructs in 24 hours</span>
            </div>

            <h1 className="text-[36px] leading-[1.1] font-bold tracking-tight text-[#FAFAFA] sm:text-[60px]">
              Say less.{' '}
              <span className="bg-brand-gradient bg-clip-text text-transparent">
                Share freely.
              </span>
            </h1>

            <p className="mt-5 max-w-xl text-base leading-relaxed text-[#A1A1AA] sm:text-lg">
              Create a temporary secret room with just a link. Invite your
              people, chat anonymously, and let everything expire after 24 hours.
            </p>

            <div className="mt-8 flex w-full justify-center">
              <RoomInput showSuggestions />
            </div>

            <HeroPreview />
          </div>
        </section>

        {/* Key Highlights Strip */}
        <section className="border-y border-[#2B2B35]/70 bg-[#111116]/60 px-4 py-8 sm:px-6">
          <div className="mx-auto grid max-w-5xl grid-cols-2 gap-6 text-center md:grid-cols-4">
            {HIGHLIGHTS.map((item) => (
              <div key={item.label}>
                <p className="text-lg font-bold text-[#FAFAFA] sm:text-xl">
                  {item.label}
                </p>
                <p className="mt-0.5 text-xs text-[#71717A] sm:text-sm">
                  {item.sub}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* How It Works */}
        <section className="border-b border-[#2B2B35]/70 bg-[#111116]/30 px-4 py-16 sm:px-6 sm:py-20">
          <div className="mx-auto max-w-5xl">
            <div className="text-center">
              <p className="text-xs font-semibold tracking-widest text-[#A78BFA] uppercase">
                Simple Flow
              </p>
              <h2 className="mt-2 text-2xl font-bold tracking-tight text-[#FAFAFA] sm:text-[32px]">
                How It Works
              </h2>
            </div>

            <div className="relative mt-10 grid gap-5 md:grid-cols-3">
              {STEPS.map((step) => {
                const Icon = step.icon;
                return (
                  <div
                    key={step.title}
                    className="relative rounded-[16px] border border-[#2B2B35] bg-[#18181F] p-6 transition-colors hover:border-[#8B5CF6]/40"
                  >
                    <div className="mb-4 flex items-center justify-between">
                      <div className="inline-flex h-11 w-11 items-center justify-center rounded-[12px] bg-[#20202A] text-[#A78BFA]">
                        <Icon className="h-5 w-5" aria-hidden="true" />
                      </div>
                      <span className="font-mono text-xs font-bold text-[#71717A]">
                        {step.num}
                      </span>
                    </div>
                    <h3 className="text-lg font-bold text-[#FAFAFA]">
                      {step.title}
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-[#A1A1AA]">
                      {step.description}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* Feature Bento Grid */}
        <FeatureBento />

        {/* Use Cases */}
        <UseCases />

        {/* Privacy & Transparency Highlight */}
        <section className="border-t border-[#2B2B35]/70 px-4 py-16 sm:px-6 sm:py-20">
          <div className="mx-auto max-w-4xl rounded-[20px] border border-[#2B2B35] bg-[#18181F] p-6 sm:p-10">
            <div className="flex flex-col items-center text-center">
              <div className="mb-4 inline-flex h-12 w-12 items-center justify-center rounded-full bg-[#8B5CF6]/15 text-[#A78BFA]">
                <ShieldCheck className="h-6 w-6" aria-hidden="true" />
              </div>
              <h2 className="text-2xl font-bold text-[#FAFAFA] sm:text-[30px]">
                No accounts. No profiles. Just a room.
              </h2>
              <p className="mt-3 max-w-xl text-sm leading-relaxed text-[#A1A1AA] sm:text-base">
                You can join a room without registering. Room links are
                accessible to anyone who has them, and conversations are subject
                to our 24-hour retention policy.
              </p>
            </div>

            <div className="mt-8 grid gap-4 sm:grid-cols-2">
              <div className="rounded-[16px] border border-[#2B2B35] bg-[#111116] p-5">
                <p className="text-sm font-bold text-[#FAFAFA]">What Shhly does</p>
                <ul className="mt-3 space-y-2 text-xs leading-relaxed text-[#A1A1AA] sm:text-sm">
                  <li className="flex items-start gap-2">
                    <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#22C55E]" aria-hidden="true" />
                    <span>Zero sign-ups, emails, or personal profiles.</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#22C55E]" aria-hidden="true" />
                    <span>Automatic 24-hour deletion &amp; search-engine noindex.</span>
                  </li>
                </ul>
              </div>

              <div className="rounded-[16px] border border-[#2B2B35] bg-[#111116] p-5">
                <p className="text-sm font-bold text-[#FAFAFA]">Good to know</p>
                <ul className="mt-3 space-y-2 text-xs leading-relaxed text-[#A1A1AA] sm:text-sm">
                  <li className="flex items-start gap-2">
                    <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#38BDF8]" aria-hidden="true" />
                    <span>Anyone with the active room link can join and read.</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#38BDF8]" aria-hidden="true" />
                    <span>Not end-to-end encrypted — avoid sharing passwords.</span>
                  </li>
                </ul>
              </div>
            </div>
          </div>
        </section>

        {/* FAQ Accordion */}
        <FaqAccordion />

        {/* Final CTA Banner */}
        <section className="px-4 pb-16 sm:px-6 sm:pb-24">
          <div className="relative mx-auto max-w-4xl overflow-hidden rounded-[20px] border border-[#8B5CF6]/30 bg-[#18181F] p-8 text-center sm:p-12">
            <div
              aria-hidden="true"
              className="bg-hero-glow pointer-events-none absolute inset-0 opacity-90"
            />
            <div className="relative">
              <img
                src="/shhly-icon.png"
                alt=""
                aria-hidden="true"
                className="mx-auto mb-4 h-12 w-12 object-contain"
              />
              <h2 className="text-2xl font-bold text-[#FAFAFA] sm:text-3xl">
                Ready to open a secret room?
              </h2>
              <p className="mx-auto mt-2 max-w-md text-sm text-[#A1A1AA] sm:text-base">
                Pick a room name, share the link, and let the clock handle the
                rest.
              </p>
              <button
                type="button"
                onClick={scrollToHero}
                className="bg-cta-gradient mt-6 inline-flex min-h-12 cursor-pointer items-center gap-2 rounded-[12px] px-6 text-sm font-semibold text-[#FAFAFA] transition-all hover:brightness-110 sm:text-base"
              >
                <ArrowUp className="h-4 w-4" aria-hidden="true" />
                <span>Create a Room Now</span>
              </button>
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
