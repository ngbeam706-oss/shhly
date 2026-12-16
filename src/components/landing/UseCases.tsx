import { Terminal, PartyPopper, Zap, Calendar } from 'lucide-react';

const USE_CASES = [
  {
    icon: Terminal,
    title: 'Quick Code & Log Drops',
    description:
      'Share a stack trace, JSON payload, or config snippet with a teammate without cluttering permanent Slack channels.',
  },
  {
    icon: PartyPopper,
    title: 'Friends & Weekend Plans',
    description:
      'Spin up shhly.in/friday-trip and coordinate in seconds — nobody has to download an app or sign up.',
  },
  {
    icon: Zap,
    title: 'Focused Side-Channels',
    description:
      'Temporary war-rooms for a release, hackathon, or brainstorming session that clean themselves up tomorrow.',
  },
  {
    icon: Calendar,
    title: 'One-Off Events & Meetups',
    description:
      'Share a simple room link at a workshop or meetup for live Q&A that disappears after the event.',
  },
];

export function UseCases() {
  return (
    <section className="border-t border-[#2B2B35]/70 bg-[#111116]/40 px-4 py-16 sm:px-6 sm:py-20">
      <div className="mx-auto max-w-5xl">
        <div className="mx-auto max-w-2xl text-center">
          <p className="text-xs font-semibold tracking-widest text-[#A78BFA] uppercase">
            Use Cases
          </p>
          <h2 className="mt-2 text-2xl font-bold tracking-tight text-[#FAFAFA] sm:text-[32px]">
            Built for moments that don&apos;t need a history
          </h2>
        </div>

        <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {USE_CASES.map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.title}
                className="rounded-[16px] border border-[#2B2B35] bg-[#18181F] p-5 transition-colors hover:border-[#8B5CF6]/40"
              >
                <div className="mb-3.5 inline-flex h-10 w-10 items-center justify-center rounded-[12px] bg-[#20202A] text-[#A78BFA]">
                  <Icon className="h-5 w-5" aria-hidden="true" />
                </div>
                <h3 className="text-base font-bold text-[#FAFAFA]">{item.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-[#A1A1AA]">
                  {item.description}
                </p>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
