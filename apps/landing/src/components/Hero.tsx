'use client';

import {
  lazy,
  Suspense,
  useCallback,
  useEffect,
  useRef,
  useState,
  type FormEvent,
} from 'react';
import { useRouter } from 'next/navigation';
import { ArrowRight, FileSpreadsheet, FileText } from 'lucide-react';
import { AnimatedDotPattern } from './AnimatedDotPattern';
import {
  useInView,
  useMinWidth,
  useQualityTier,
  useReducedMotion,
  useWebGLSupport,
} from '@/lib/hooks';
import { SceneBoundary } from './SceneBoundary';
import type { HeroPromptExample } from '@/three/HeroPromptScene';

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
    label: 'PA/VA Ops',
    prompt: 'Summarise client meetings and draft follow-up emails',
    agentReply: 'Agent extracts action items & prepares email drafts for your confirmation.',
    actionTag: 'Executive assistant',
  },
];

function PromptChips() {
  return (
    <>
      <span className="inline-flex min-h-7 items-center gap-1 rounded-full border border-[#0f2322]/15 bg-white px-2.5 py-1 text-[10px] font-semibold text-[#1b7068] sm:min-h-8 sm:gap-1.5 sm:px-3 sm:text-[11px]">
        <FileSpreadsheet className="h-3.5 w-3.5" aria-hidden="true" />
        Pipeline export
      </span>
      <span className="inline-flex min-h-7 items-center gap-1 rounded-full border border-[#0f2322]/15 bg-white px-2.5 py-1 text-[10px] font-semibold text-[#1b7068] sm:min-h-8 sm:gap-1.5 sm:px-3 sm:text-[11px]">
        <FileText className="h-3.5 w-3.5" aria-hidden="true" />
        Onboarding notes
      </span>
    </>
  );
}

function HeroPromptFallback({
  example,
  promptText,
  typing,
  onEdit,
  showAction = true,
}: {
  example: HeroPromptExample;
  promptText: string;
  typing: boolean;
  onEdit: () => void;
  showAction?: boolean;
}) {
  return (
    <div className="rounded-2xl border border-[#0f2322]/15 bg-[#f4fbfa] p-4 text-left shadow-soft sm:rounded-3xl sm:p-6">
      <p className="text-xs font-bold text-[#1b7068]">
        {example.label} · {example.actionTag}
      </p>
      <p className="mt-2 min-h-[3.25rem] text-base font-semibold leading-snug text-[#0f2322] sm:mt-3 sm:min-h-0 sm:text-2xl">
        {promptText || (
          <span className="font-medium text-[#6b8b87]">
            Describe what you want GrowthOS to prepare
          </span>
        )}
        {typing && (
          <span className="ml-0.5 font-normal text-[#14b5a5]" aria-hidden="true">
            |
          </span>
        )}
      </p>
      <p className="mt-2 text-[11px] leading-relaxed text-[#2d5753] sm:mt-3 sm:text-xs">
        {example.agentReply}
      </p>
      <div className="mt-3 flex flex-wrap items-center gap-1.5 sm:mt-4 sm:gap-2">
        <PromptChips />
        {showAction && (
          <button
            type="button"
            onClick={onEdit}
            className="ml-auto inline-flex min-h-10 items-center justify-center rounded-full bg-[#14b5a5] px-3.5 text-xs font-bold text-[#0b2422] transition hover:bg-[#19cab8] sm:min-h-11 sm:px-4"
          >
            Write your own
          </button>
        )}
      </div>
    </div>
  );
}

function HeroPromptPlayback({
  example,
  show3D,
  active,
  tier,
  reduced,
  paused,
  onEdit,
  onNextExample,
}: {
  example: HeroPromptExample;
  show3D: boolean;
  active: boolean;
  tier: ReturnType<typeof useQualityTier>;
  reduced: boolean;
  paused: boolean;
  onEdit: () => void;
  onNextExample: () => void;
}) {
  const [displayedPrompt, setDisplayedPrompt] = useState('');
  const promptCycle = useRef<{
    phase: 'typing' | 'holding' | 'deleting' | 'next';
    characterIndex: number;
  }>({ phase: 'typing', characterIndex: 0 });

  useEffect(() => {
    if (paused) return;

    let timer: number;
    const examplePrompt = example.prompt;
    const advance = () => {
      const cycle = promptCycle.current;

      if (cycle.phase === 'typing') {
        if (cycle.characterIndex < examplePrompt.length) {
          cycle.characterIndex += 1;
          setDisplayedPrompt(examplePrompt.slice(0, cycle.characterIndex));
          timer = window.setTimeout(advance, 42);
        } else {
          cycle.phase = 'holding';
          timer = window.setTimeout(advance, 1500);
        }
        return;
      }

      if (cycle.phase === 'holding') {
        cycle.phase = 'deleting';
        timer = window.setTimeout(advance, 550);
        return;
      }

      if (cycle.phase === 'deleting') {
        if (cycle.characterIndex > 0) {
          cycle.characterIndex -= 1;
          setDisplayedPrompt(examplePrompt.slice(0, cycle.characterIndex));
          timer = window.setTimeout(advance, 24);
        } else {
          cycle.phase = 'next';
          timer = window.setTimeout(advance, 450);
        }
        return;
      }

      cycle.phase = 'typing';
      cycle.characterIndex = 0;
      setDisplayedPrompt('');
      onNextExample();
    };

    timer = window.setTimeout(advance, 0);
    return () => window.clearTimeout(timer);
  }, [example.prompt, onNextExample, paused]);

  const promptText = reduced ? example.prompt : displayedPrompt;

  if (show3D) {
    return (
      <div
        role="button"
        tabIndex={0}
        onClick={onEdit}
        onKeyDown={(event) => {
          if (event.key === 'Enter' || event.key === ' ') {
            event.preventDefault();
            onEdit();
          }
        }}
        aria-label="Edit the GrowthOS prompt"
        className="relative h-[180px] w-full cursor-text sm:h-[196px]"
      >
        <span className="sr-only">
          {example.label}: {example.prompt}. Activate to write your own prompt.
        </span>
        <SceneBoundary
          fallback={
            <HeroPromptFallback
              example={example}
              promptText={promptText}
              typing={!reduced}
              onEdit={onEdit}
              showAction={false}
            />
          }
        >
          <Suspense fallback={null}>
            <HeroPromptScene
              active={active}
              example={example}
              promptText={promptText}
              typing={!reduced}
              tier={tier}
            />
          </Suspense>
        </SceneBoundary>
      </div>
    );
  }

  return (
    <HeroPromptFallback
      example={example}
      promptText={promptText}
      typing={!reduced}
      onEdit={onEdit}
    />
  );
}

export function Hero() {
  const router = useRouter();
  const [activeIndex, setActiveIndex] = useState(0);
  const [prompt, setPrompt] = useState('');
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
  const animationPaused =
    editingPrompt || reduced || !inView || hoverPaused || focusPaused || !pageVisible;

  const nextExample = useCallback(() => {
    setActiveIndex((previous) => (previous + 1) % PROMPT_EXAMPLES.length);
  }, []);

  useEffect(() => {
    const onVisibility = () => setPageVisible(!document.hidden);
    onVisibility();
    document.addEventListener('visibilitychange', onVisibility);
    return () => document.removeEventListener('visibilitychange', onVisibility);
  }, []);

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const cleaned = prompt.trim() || activeExample.prompt;
    router.push(`/start?prompt=${encodeURIComponent(cleaned)}`);
  }

  function openEditor() {
    setPrompt(activeExample.prompt);
    setEditingPrompt(true);
  }

  return (
    <section
      ref={sectionRef}
      id="top"
      className="relative isolate overflow-hidden bg-[#b4ede7] pb-16 pt-32 text-[#0f2322] sm:pb-24 sm:pt-40"
    >
      <AnimatedDotPattern color="#1b7068" />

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

        <form onSubmit={handleSubmit} className="mx-auto mt-7 max-w-3xl sm:mt-10">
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
              <div className="rounded-2xl border border-[#0f2322]/15 bg-[#f4fbfa] p-4 text-left shadow-soft sm:rounded-3xl sm:p-6">
                <label
                  htmlFor="hero-growth-prompt"
                  className="block text-xs font-bold text-[#1b7068]"
                >
                  Your prompt
                </label>
                <textarea
                  id="hero-growth-prompt"
                  rows={2}
                  autoFocus
                  value={prompt}
                  onChange={(event) => setPrompt(event.target.value)}
                  onFocus={(event) => event.currentTarget.select()}
                  placeholder="Describe the growth outcome you want GrowthOS to prepare…"
                  className="mt-2 min-h-[72px] w-full resize-none bg-transparent text-base font-semibold leading-snug text-[#0f2322] placeholder:text-[#244744]/50 focus:outline-none sm:min-h-[88px] sm:text-2xl"
                />
                <div className="mt-2 flex flex-wrap items-center gap-3 text-xs text-[#2d5753]">
                  <span>GrowthOS will prepare a starting point for your review.</span>
                </div>
              </div>
            ) : (
              <HeroPromptPlayback
                example={activeExample}
                show3D={show3D}
                active={inView}
                tier={tier}
                reduced={reduced}
                paused={animationPaused}
                onEdit={openEditor}
                onNextExample={nextExample}
              />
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
