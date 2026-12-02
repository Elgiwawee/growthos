import Link from 'next/link';
import { ArrowRight } from 'lucide-react';

export function FinalCta() {
  return (
    <section
      id="final-cta"
      aria-labelledby="final-cta-heading"
      className="bg-[#b4ede7] pb-20 pt-8 text-[#f4fbfa] sm:pb-24"
    >
      <div className="shell">
        {/* Bold Bounty-proportioned dark CTA card with subtle dot-matrix pattern */}
        <div className="relative overflow-hidden rounded-3xl bg-[#1b7068] p-8 shadow-card sm:p-12 lg:p-14">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-y-0 right-0 w-1/2 opacity-25"
            style={{
              backgroundImage: 'radial-gradient(#b4ede7 2px, transparent 2px)',
              backgroundSize: '20px 20px',
            }}
          />

          <div className="relative z-10 grid items-center gap-10 lg:grid-cols-[1.15fr_0.85fr]">
            <div>
              <h2
                id="final-cta-heading"
                className="max-w-xl text-[clamp(1.9rem,4.2vw,3.1rem)] font-bold leading-[1.08] tracking-tight text-[#f4fbfa]"
              >
                Stop getting confused on what to do. Let opportunities follow you.
              </h2>

              <p className="mt-6 text-sm font-medium text-[#b4ede7]">
                Start with a goal. Review every consequential step before it runs.
              </p>

              <Link
                href="/start"
                className="mt-4 inline-flex items-center justify-center gap-2 rounded-full bg-[#14b5a5] px-8 py-3.5 text-sm font-bold text-[#0b2422] shadow-md transition hover:bg-[#19cab8]"
              >
                Start Growth
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>

            <div className="grid gap-5 sm:grid-cols-2">
              <div className="rounded-2xl border border-[#b4ede7]/20 bg-[#0f2322]/35 p-4 backdrop-blur-sm">
                <p className="text-lg font-bold text-[#f4fbfa]">Start with a request</p>
                <p className="mt-1 text-xs leading-relaxed text-[#d4f2ee]">
                  Describe a goal in plain language and attach the context you already have.
                </p>
              </div>
              <div className="rounded-2xl border border-[#b4ede7]/20 bg-[#0f2322]/35 p-4 backdrop-blur-sm">
                <p className="text-lg font-bold text-[#f4fbfa]">Human approval</p>
                <p className="mt-1 text-xs leading-relaxed text-[#d4f2ee]">
                  Consequential actions pause for your recorded decision.
                </p>
              </div>
              <div className="rounded-2xl border border-[#b4ede7]/20 bg-[#0f2322]/35 p-4 backdrop-blur-sm">
                <p className="text-lg font-bold text-[#f4fbfa]">One connected workspace</p>
                <p className="mt-1 text-xs leading-relaxed text-[#d4f2ee]">
                  Diagnosis, opportunities and execution stay linked.
                </p>
              </div>
              <div className="rounded-2xl border border-[#b4ede7]/20 bg-[#0f2322]/35 p-4 backdrop-blur-sm">
                <p className="text-lg font-bold text-[#f4fbfa]">Visible progress</p>
                <p className="mt-1 text-xs leading-relaxed text-[#d4f2ee]">
                  Tasks, owners, timelines and outcomes remain easy to review.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
