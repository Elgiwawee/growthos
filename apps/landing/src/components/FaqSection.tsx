'use client';

import { useState } from 'react';
import Link from 'next/link';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowRight, Minus, Plus } from 'lucide-react';
import { useReducedMotion } from '@/lib/hooks';

const CORE_FAQS = [
  {
    id: 'what-is-growthos',
    question: 'What is GrowthOS?',
    answer:
      'GrowthOS AI is a multi-tenant business growth workspace concept where AI agents help you understand your business, diagnose growth gaps, uncover opportunities and organise execution. This repository is the Phase 1 foundation prototype: the identity, tenancy and audit backend skeleton exist, while the product demonstrations on this page are illustrative front-end previews.',
  },
  {
    id: 'what-if-wrong',
    question: 'What if the agent gets something wrong?',
    answer:
      'GrowthOS is designed around deterministic autonomy ceilings (decision D-001). Agents may analyse, draft and recommend, but consequential actions — such as external messages, third-party contact, payments, permissions, publishing or deletion — pause for a recorded human approval before execution. Ambiguous or unrecognised actions fail toward human review rather than running silently.',
  },
  {
    id: 'is-data-safe',
    question: 'Is my data safe?',
    answer:
      'This public landing page uses no tracking pixels, advertising cookies or analytics endpoints, and prompts previewed here are not stored externally. In the Phase 1 backend foundation, tenant data is isolated per organisation with Argon2id password hashing, server-side sessions, PostgreSQL row-level security and an append-only audit log — though cloud deployment, third-party security audits and live AI connectors remain future milestones.',
  },
];

export function FaqSection() {
  const [openId, setOpenId] = useState<string | null>(null);
  const reduced = useReducedMotion();

  return (
    <section
      id="faq"
      aria-labelledby="faq-heading"
      className="relative scroll-mt-24 overflow-hidden bg-[#b4ede7] py-16 text-[#0f2322] sm:py-24"
    >
      <div className="shell relative z-10">
        <div className="mx-auto max-w-3xl text-center">
          <h2
            id="faq-heading"
            className="text-[clamp(1.85rem,4vw,2.75rem)] font-bold leading-tight text-[#0f2322]"
          >
            Three questions everyone asks
          </h2>
        </div>

        {/* Clean centered Bounty-style hairline accordion */}
        <div className="mx-auto mt-10 max-w-3xl divide-y divide-[#0f2322]/15 border-y border-[#0f2322]/15">
          {CORE_FAQS.map((item, idx) => {
            const isOpen = openId === item.id;
            return (
              <div key={item.id}>
                <button
                  type="button"
                  aria-expanded={isOpen}
                  aria-controls={`faq-panel-${item.id}`}
                  onClick={() => setOpenId(isOpen ? null : item.id)}
                  className="flex w-full items-center justify-between gap-4 py-5 text-left transition hover:opacity-80 sm:py-6"
                >
                  <span className="flex items-center gap-4 text-base font-semibold text-[#0f2322] sm:text-lg">
                    <span className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-md border border-[#0f2322]/15 bg-white/55 font-mono text-[11px] font-bold text-[#1b7068]">
                      0{idx + 1}
                    </span>
                    <span>{item.question}</span>
                  </span>
                  <span className="shrink-0 text-[#1b7068]" aria-hidden="true">
                    {isOpen ? <Minus className="h-5 w-5" /> : <Plus className="h-5 w-5" />}
                  </span>
                </button>

                <AnimatePresence initial={false}>
                  {isOpen && (
                    <motion.div
                      id={`faq-panel-${item.id}`}
                      initial={reduced ? false : { height: 0, opacity: 0 }}
                      animate={{ height: 'auto', opacity: 1 }}
                      exit={reduced ? undefined : { height: 0, opacity: 0 }}
                      transition={{ duration: 0.22 }}
                      className="overflow-hidden"
                    >
                      <p className="pb-6 pl-11 pr-6 text-sm leading-relaxed text-[#1d403d] sm:text-[15px]">
                        {item.answer}
                      </p>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            );
          })}
        </div>

        <div className="mt-8 text-center">
          <Link
            href="/faq"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#1b7068] underline-offset-4 hover:underline"
          >
            Read all Frequently Asked Questions
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>
      </div>
    </section>
  );
}
