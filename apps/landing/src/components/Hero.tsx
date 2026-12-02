'use client';

import { lazy, Suspense, useEffect, useState, type FormEvent } from 'react';
import { useRouter } from 'next/navigation';
import { ArrowRight, FileSpreadsheet, FileText } from 'lucide-react';
import {
  useInView,
  useMinWidth,
  useQualityTier,
  useReducedMotion,
  useWebGLSupport,
} from '@/lib/hooks';
import { SceneBoundary } from './SceneBoundary';
import type { HeroPromptExample } from '@/three/HeroPromptScene';

const HeroDotsScene = lazy(() => import('@/three/HeroDotsScene'));
const HeroPromptScene = lazy(() => import('@/three/HeroPromptScene'));

const PROMPT_EXAMPLES: HeroPromptExample[] = [
  {
    id: 'clients',
    label: 'Opportunities',
    prompt: 'Find me 20 potential clients for my business',
    agentReply: 'Agent prepares target criteria, checks sources & drafts outreach for approval.',
    actionTag: 'Lead discovery',
  },
  {
    id: 'gaps',
    label: 'Growth Gaps',
    prompt: 'Diagnose where qualified leads drop off in onboarding',
    agentReply: 'Agent compares conversion signals across steps & isolates the bottleneck.',
    actionTag: 'Diagnostic brief',
  },
  {
    id: 'costs',
    label: 'Reduce Costs',
    prompt: 'Review recurring software tools and flag unused spend',
    agentReply: 'Agent groups vendor invoices & highlights duplicate seats for review.',
    actionTag: 'Spend audit',
  },
  {
    id: 'pa',
    label: 'PA / VA Ops',
    prompt: 'Summarise client meetings and draft follow-up emails',
    agentReply: 'Agent extracts action items & prepares email drafts for your confirmation.',
    actionTag: 'Executive assistant',
  },
];

const ROTATION_MS = 7000;

function StaticDotsFallback() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 opacity-35"
      style={{
        backgroundImage:
          'radial-gradient(circle at 14% 18%, #1b7068 0 1.5px, transparent 1.6px), radial-gradient(circle at 62% 28%, #1b7068 0 1.5px, transparent 1.6px), radial-gradient(circle at 84% 64%, #1b7068 0 1.5px, transparent 1.6px), radial-gradient(circle at 32% 72%, #1b7068 0 1.5px, transparent 1.6px)',
        backgroundSize: '260px 220px, 310px 250px, 280px 230px, 340px 260px',
      }}
    />
  );
}

function PromptChips() {
  return (
    <>
      <span className="inline-flex min-h-8 items-center gap-1.5 rounded-full border border-[#0f2322]/15 bg-white px-3 py-1 text-[11px] font-semibold text-[#1b7068]">
        <FileSpreadsheet className="h-3.5 w-3.5" aria-hidden="true" />
        Pipeline export
      </span>
      <span className="inline-flex min-h-8 items-center gap-1.5 rounded-full border border-[#0f2322]/15 bg-white px-3 py-1 text-[11px] font-semibold text-[#1b7068]">
        <FileText className="h-3.5 w-3.5" aria-hidden="true" />
        Onboarding notes
      </span>
    </>
  );
}

function HeroPromptFallback({
  example,
  onEdit,
  showAction = true,
}: {
  example: HeroPromptExample;
  onEdit: () => void;
  showAction?: boolean;
}) {
  return (
    <div className="rounded-3xl border border-[#0f2322]/15 bg-[#f4fbfa] p-5 text-left shadow-soft sm:p-6">
      <p className="text-xs font-bold text-[#1b7068]">
        {example.label} · {example.actionTag}
      </p>
      <p className="mt-3 text-lg font-semibold leading-snug text-[#0f2322] sm:text-2xl">
        {example.prompt}
      </p>
      <p className="mt-3 text-xs leading-relaxed text-[#2d5753]">{example.agentReply}</p>
      <div className="mt-4 flex flex-wrap items-center gap-2">
        <PromptChips />
        {showAction && (
          <button
            type="button"
            onClick={onEdit}
            className="ml-auto inline-flex min-h-11 items-center justify-center rounded-full bg-[#14b5a5] px-4 text-xs font-bold text-[#0b2422] transition hover:bg-[#19cab8]"
          >
            Write your own
          </button>
        )}
      </div>
    </div>
  );
}

export function Hero() {
  const router = useRouter();
  const [activeIndex, setActiveIndex] = useState(0);
  const [prompt, setPrompt] = useState<string>(PROMPT_EXAMPLES[0].prompt);
  const [editingPrompt, setEditingPrompt] = useState(false);
  const [hoverPaused, setHoverPaused] = useState(false);
  const [focusPaused, setFocusPaused] = useState(false);
  const [pageVisible, setPageVisible] = useState(true);

  const { ref: sectionRef, inView } = useInView<HTMLElement>('240px');
  const reduced = useReducedMotion();
  const webgl = useWebGLSupport();
  const tier = useQualityTier();
  const wide = useMinWidth(768);

  const activeExample = PROMPT_EXAMPLES[activeIndex];
  const show3D = webgl && !reduced && wide;

  useEffect(() => {
    const onVisibility = () => setPageVisible(!document.hidden);
    onVisibility();
    document.addEventListener('visibilitychange', onVisibility);
    return () => document.removeEventListener('visibilitychange', onVisibility);
  }, []);

  useEffect(() => {
    if (editingPrompt) return;
    setPrompt(activeExample.prompt);
  }, [activeExample, editingPrompt]);

  useEffect(() => {
    if (editingPrompt || reduced || !inView || hoverPaused || focusPaused || !pageVisible) {
      return;
    }

    const timer = window.setTimeout(() => {
      setActiveIndex((previous) => {
        if (PROMPT_EXAMPLES.length < 2) return previous;
        let next = previous;
        while (next === previous) {
          next = Math.floor(Math.random() * PROMPT_EXAMPLES.length);
        }
        return next;
      });
    }, ROTATION_MS);

    return () => window.clearTimeout(timer);
  }, [activeIndex, editingPrompt, reduced, inView, hoverPaused, focusPaused, pageVisible]);

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const cleaned = prompt.trim() || activeExample.prompt;
    router.push(`/start?prompt=${encodeURIComponent(cleaned)}`);
  }

  function openEditor() {
    setEditingPrompt(true);
  }

  function closeEditor() {
    setPrompt(activeExample.prompt);
    setEditingPrompt(false);
  }

  return (
    <section
      ref={sectionRef}
      id="top"
      className="relative isolate overflow-hidden bg-[#b4ede7] pb-16 pt-32 text-[#0f2322] sm:pb-24 sm:pt-40"
    >
      <div className="pointer-events-none absolute inset-0" aria-hidden="true">
        <StaticDotsFallback />
        {webgl && !reduced && (
          <div className="absolute inset-0">
            <SceneBoundary fallback={<StaticDotsFallback />}>
              <Suspense fallback={null}>
                <HeroDotsScene active={inView} tier={tier} />
              </Suspense>
            </SceneBoundary>
          </div>
        )}
      </div>

      <div className="shell relative z-10">
        <div className="mx-auto max-w-3xl text-center">
          <h1 className="text-[clamp(2.35rem,5.8vw,4.35rem)] font-bold leading-[1.06] tracking-[-0.035em] text-[#0f2322]">
            Accelerate your business growth.
          </h1>

          <div className="mt-4 flex justify-center">
            <span className="inline-block rounded-2xl bg-[#14b5a5]/30 px-5 py-2 text-[clamp(1.15rem,2.6vw,1.65rem)] font-bold leading-snug text-[#0b2422] ring-1 ring-[#14b5a5]/60">
              Identify opportunities. Diagnose growth gaps.
            </span>
          </div>

          <p className="mx-auto mt-5 max-w-xl text-[15.5px] leading-relaxed text-[#1f4542] sm:text-[17px]">
            A workspace where AI agents handle your business issues, work as your PA/VA.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="mx-auto mt-10 max-w-3xl">
          <div
            onMouseEnter={() => setHoverPaused(true)}
            onMouseLeave={() => setHoverPaused(false)}
            onFocusCapture={() => setFocusPaused(true)}
            onBlurCapture={(event) => {
              const next = event.relatedTarget as Node | null;
              if (!next || !event.currentTarget.contains(next)) setFocusPaused(false);
            }}
          >
            {editingPrompt ? (
              <div className="rounded-3xl border border-[#0f2322]/15 bg-[#f4fbfa] p-5 text-left shadow-soft sm:p-6">
                <label
                  htmlFor="hero-growth-prompt"
                  className="block text-xs font-bold text-[#1b7068]"
                >
                  Your prompt
                </label>
                <textarea
                  id="hero-growth-prompt"
                  rows={3}
                  autoFocus
                  value={prompt}
                  onChange={(event) => setPrompt(event.target.value)}
                  onFocus={(event) => event.currentTarget.select()}
                  placeholder="Describe the growth outcome you want GrowthOS to prepare…"
                  className="mt-2 w-full resize-none bg-transparent text-lg font-semibold leading-snug text-[#0f2322] placeholder:text-[#244744]/50 focus:outline-none sm:text-2xl"
                />
                <div className="mt-2 flex flex-wrap items-center justify-between gap-3 text-xs text-[#2d5753]">
                  <span>GrowthOS will prepare a starting point for your review.</span>
                  <button
                    type="button"
                    onClick={closeEditor}
                    className="inline-flex min-h-11 items-center font-semibold text-[#1b7068] underline-offset-4 hover:underline"
                  >
                    Preview examples
                  </button>
                </div>
              </div>
            ) : show3D ? (
              <div
                role="button"
                tabIndex={0}
                onClick={openEditor}
                onKeyDown={(event) => {
                  if (event.key === 'Enter' || event.key === ' ') {
                    event.preventDefault();
                    openEditor();
                  }
                }}
                aria-label="Edit the GrowthOS prompt"
                className="relative h-[180px] w-full cursor-text sm:h-[196px]"
              >
                <span className="sr-only">
                  {activeExample.label}: {activeExample.prompt}. Activate to write your own prompt.
                </span>
                <SceneBoundary
                  fallback={
                    <HeroPromptFallback
                      example={activeExample}
                      onEdit={openEditor}
                      showAction={false}
                    />
                  }
                >
                  <Suspense fallback={null}>
                    <HeroPromptScene active={inView} example={activeExample} tier={tier} />
                  </Suspense>
                </SceneBoundary>
              </div>
            ) : (
              <HeroPromptFallback example={activeExample} onEdit={openEditor} />
            )}

            {show3D && !editingPrompt && (
              <p className="mt-2 text-center text-[11px] font-medium text-[#244744]">
                Click the prompt to write your own.
              </p>
            )}
          </div>

          <div className="mt-6 flex flex-col items-center gap-2.5">
            <button
              type="submit"
              className="inline-flex min-h-12 items-center justify-center gap-2 rounded-full bg-[#14b5a5] px-8 py-3.5 text-sm font-semibold text-[#0b2422] shadow-md transition hover:bg-[#19cab8] active:scale-[0.99]"
            >
              Start Growth
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </button>
            <p className="text-xs font-medium text-[#244744]">
              Describe a goal. GrowthOS prepares a starting point for your review.
            </p>
          </div>
        </form>
      </div>
    </section>
  );
}
