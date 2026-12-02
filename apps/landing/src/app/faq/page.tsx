import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowLeft, ArrowRight, ShieldCheck } from 'lucide-react';
import { Header } from '@/components/Header';
import { Footer } from '@/components/Footer';

export const metadata: Metadata = {
  title: 'Frequently Asked Questions — GrowthOS AI',
  description:
    'Honest answers about GrowthOS AI, human approval governance (D-001), data handling and Phase 1 prototype scope.',
};

const ALL_FAQS = [
  {
    id: 'what-is-growthos',
    question: 'What is GrowthOS?',
    answer:
      'GrowthOS AI is a business growth operating system concept where AI agents help you understand your business, diagnose growth gaps, surface opportunities and prepare structured execution. In this repository, Phase 1 delivers the identity, multi-tenant isolation, append-only audit skeleton and this landing experience.',
  },
  {
    id: 'what-if-wrong',
    question: 'What if the agent gets something wrong?',
    answer:
      'Under decision D-001, agents can research, analyse, organise and draft recommendations, but deterministic platform ceilings stop any consequential action — such as external messaging, third-party contact, payments, permission changes, publishing or deletion — until a human explicitly approves it. Unknown or ambiguous actions default to requiring human review.',
  },
  {
    id: 'is-data-safe',
    question: 'Is my data safe?',
    answer:
      'The landing page and /start prototype collect no tracking cookies, analytics pixels or external form submissions. In the Phase 1 backend foundation, organisations are separated with server-side sessions, Argon2id password hashing, PostgreSQL row-level security and an append-only hash-chained audit trail. External cloud hosting, certifications and live AI integrations are not yet deployed.',
  },
  {
    id: 'governance',
    question: 'How do human approval and guardrails work in practice?',
    answer:
      'Autonomy is structured as a ladder (A0 Observe through A4 Autonomous work within strict limits). Consequential actions always require a recorded human decision, and a kill switch is designed to block active runs rather than queueing them. Every gate and decision is written to the audit chain.',
  },
  {
    id: 'prototype-status',
    question: 'What is live today vs. simulated in this Phase 1 prototype?',
    answer:
      'The Django foundation API implements authentication, organisations, workspaces, roles, tenant isolation, audit logging and the D-001 policy engine. Live AI reasoning, document ingestion, Growth-Gap playbooks, email/CRM connectors and the public API pilot are Phase 2+ milestones; the product views and /start flow on this site are illustrative front-end previews.',
  },
  {
    id: 'prototype-terms',
    question: 'Are there live accounts, billing or legal entity claims on this site?',
    answer:
      'No. This is an internal Phase 1 prototype. No paid subscriptions, external domains, trademark clearance or formal legal policies are asserted here.',
  },
];

export default function FaqPage() {
  return (
    <>
      <Header />
      <main id="main" className="min-h-screen bg-[#b4ede7] pb-20 pt-28 text-[#0f2322] sm:pt-36">
        <div className="shell max-w-4xl">
          <Link
            href="/"
            className="inline-flex items-center gap-2 text-sm font-bold text-[#1b7068] hover:underline"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            Back to GrowthOS home
          </Link>

          <div className="mt-6 flex flex-wrap items-center justify-between gap-4">
            <div>
              <span className="inline-flex items-center gap-2 rounded-full border border-[#0f2322]/20 bg-white/55 px-3.5 py-1 font-mono text-[11px] font-semibold uppercase tracking-[0.15em] text-[#1b7068]">
                <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
                FAQ & Prototype Transparency
              </span>
              <h1 className="mt-3 text-[clamp(2rem,4.5vw,3rem)] font-bold leading-tight text-[#0f2322]">
                Frequently Asked Questions
              </h1>
            </div>
            <Link href="/start" className="cta-primary">
              Start Growth
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>

          <div className="mt-10 space-y-4">
            {ALL_FAQS.map((item, idx) => (
              <article
                key={item.id}
                id={item.id}
                className="scroll-mt-28 rounded-3xl border border-[#0f2322]/20 bg-white/65 p-6 shadow-sm sm:p-8"
              >
                <p className="font-mono text-xs font-bold uppercase tracking-[0.15em] text-[#1b7068]">
                  0{idx + 1}
                </p>
                <h2 className="mt-1.5 text-xl font-bold text-[#0f2322]">{item.question}</h2>
                <p className="mt-3 text-[15px] leading-relaxed text-[#1d403d]">{item.answer}</p>
              </article>
            ))}
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
}
