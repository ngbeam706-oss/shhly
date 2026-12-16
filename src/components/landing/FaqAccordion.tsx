import { useState } from 'react';
import { ChevronDown } from 'lucide-react';

const FAQS = [
  {
    q: 'Does the 24-hour timer reset when someone joins or sends a message?',
    a: 'No. Every room expires exactly 24 hours after its original creation time. New participants, messages, refreshes, or link shares never extend or reset the timer.',
  },
  {
    q: 'What happens if someone opens an expired room link later?',
    a: 'They will see the "This room has expired" screen. Expired slugs are temporarily tombstoned so an old shared link cannot silently spin up a brand-new room.',
  },
  {
    q: 'Will I keep the same anonymous identity if I refresh the page?',
    a: 'Yes. Your browser stores a room-scoped participant token locally so refreshing restores your mask in that room. Opening a different room or using another device generates a fresh identity.',
  },
  {
    q: 'How much code or text can I share in a single message?',
    a: 'You can send up to 1,000 lines (up to 100,000 characters) per message. Multi-line code snippets automatically render in a scrollable monospace card with a one-click Copy button.',
  },
  {
    q: 'Is Shhly private or end-to-end encrypted?',
    a: 'Shhly requires no accounts or profiles, and room pages are marked noindex for search engines. However, anyone with the active room link can enter, and messages are stored in plaintext during the 24-hour lifetime — so avoid sharing passwords or highly sensitive secrets.',
  },
];

export function FaqAccordion() {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  return (
    <section className="px-4 py-16 sm:px-6 sm:py-20">
      <div className="mx-auto max-w-3xl">
        <div className="text-center">
          <p className="text-xs font-semibold tracking-widest text-[#A78BFA] uppercase">
            Questions
          </p>
          <h2 className="mt-2 text-2xl font-bold tracking-tight text-[#FAFAFA] sm:text-[32px]">
            Frequently asked
          </h2>
        </div>

        <div className="mt-8 space-y-3">
          {FAQS.map((item, idx) => {
            const isOpen = openIndex === idx;
            return (
              <div
                key={item.q}
                className="overflow-hidden rounded-[16px] border border-[#2B2B35] bg-[#18181F] transition-colors"
              >
                <button
                  type="button"
                  aria-expanded={isOpen}
                  onClick={() => setOpenIndex(isOpen ? null : idx)}
                  className="flex min-h-14 w-full cursor-pointer items-center justify-between gap-4 px-5 py-4 text-left text-sm font-semibold text-[#FAFAFA] transition-colors hover:bg-[#20202A]/60 sm:text-base"
                >
                  <span>{item.q}</span>
                  <ChevronDown
                    className={`h-4 w-4 shrink-0 text-[#A1A1AA] transition-transform duration-200 ${
                      isOpen ? 'rotate-180 text-[#A78BFA]' : ''
                    }`}
                    aria-hidden="true"
                  />
                </button>
                {isOpen && (
                  <div className="border-t border-[#2B2B35]/60 px-5 pt-3 pb-4 text-sm leading-relaxed text-[#A1A1AA]">
                    {item.a}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
