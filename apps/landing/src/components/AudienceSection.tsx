'use client';

import { lazy, Suspense, useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { Building2, ChevronLeft, ChevronRight, Code2, User } from 'lucide-react';
import {
  useInView,
  useMinWidth,
  useQualityTier,
  useReducedMotion,
  useWebGLSupport,
} from '@/lib/hooks';
import { SceneBoundary } from './SceneBoundary';
import type { AudiencePanelItem } from '@/three/Audience3DScene';

const Audience3DScene = lazy(() => import('@/three/Audience3DScene'));

const AUDIENCE_ITEMS: AudiencePanelItem[] = [
  {
    id: 'individuals',
    index: 0,
    label: 'Individuals',
    headline: 'Personal & professional growth in one workspace.',
    summary:
      'Bring your goals, outreach tasks and daily bottlenecks together — with an AI PA/VA that prepares clear next steps you approve.',
    points: ['Personal & career growth', 'Guided daily productivity', 'You approve every action'],
    color: '#14b5a5',
    darkText: true,
  },
  {
    id: 'businesses',
    index: 1,
    label: 'Businesses',
    headline: 'Understand performance and diagnose growth gaps.',
    summary:
      'Give teams one operating picture across sales, onboarding and delivery — with tenant isolation and an append-only audit trail.',
    points: ['Diagnose growth gaps', 'Organisation-scoped data', 'Auditable team decisions'],
    color: '#b4ede7',
    darkText: true,
  },
  {
    id: 'developers',
    index: 2,
    label: 'Developers',
    headline: 'Embed GrowthOS capabilities via API.',
    summary:
      'Integrate multi-tenant GrowthOS capabilities into existing workflows using scoped API keys and contract-first OpenAPI endpoints.',
    points: ['Embed via API', 'Scoped API key auth', 'Contract-first OpenAPI 3.1'],
    color: '#1b7068',
    darkText: false,
  },
];

const iconMap = {
  individuals: User,
  businesses: Building2,
  developers: Code2,
} as const;

function AudienceCardBody({ item, detailed = false }: { item: AudiencePanelItem; detailed?: boolean }) {
  const Icon = iconMap[item.id as keyof typeof iconMap];
  return (
    <>
      <div>
        <div className="flex items-center justify-between">
          <Icon className="h-5 w-5" aria-hidden="true" />
          <span className="font-mono text-xs font-semibold">0{item.index + 1}</span>
        </div>
        <h3 className="mt-4 text-xl font-bold">{item.label}</h3>
        {detailed && (
          <p className="mt-2 text-sm font-semibold leading-snug opacity-90">{item.headline}</p>
        )}
        <p className="mt-2 text-sm leading-relaxed opacity-90">{item.summary}</p>
        <ul className="mt-4 space-y-1.5 border-t border-current/15 pt-3 text-xs font-semibold">
          {item.points.map((point) => (
            <li key={point}>• {point}</li>
          ))}
        </ul>
      </div>
    </>
  );
}

function AudienceStaticFallback({
  activeIndex,
  onSelect,
  reduced,
}: {
  activeIndex: number;
  onSelect: (index: number) => void;
  reduced: boolean;
}) {
  const activeItem = AUDIENCE_ITEMS.find((item) => item.index === activeIndex) ?? AUDIENCE_ITEMS[0];

  return (
    <div>
      {/* Mobile: the selected panel, with the controls directly below. */}
      <div className="md:hidden">
        <motion.article
          key={activeItem.id}
          initial={reduced ? false : { opacity: 0.45 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.3 }}
          style={{ backgroundColor: activeItem.color }}
          className={`rounded-3xl border p-6 ${
            activeItem.darkText
              ? 'border-[#0f2322]/20 text-[#0f2322]'
              : 'border-white/25 text-[#f4fbfa]'
          }`}
        >
          <AudienceCardBody item={activeItem} detailed />
        </motion.article>
      </div>

      {/* Tablet and desktop: all three audiences stay visible and selectable. */}
      <div className="hidden gap-4 md:grid md:grid-cols-3">
        {AUDIENCE_ITEMS.map((item) => {
          const isSelected = item.index === activeIndex;
          return (
            <article
              key={item.id}
              style={{ backgroundColor: item.color }}
              className={`relative rounded-3xl border p-6 text-left transition ${
                item.darkText
                  ? 'border-[#0f2322]/20 text-[#0f2322]'
                  : 'border-white/25 text-[#f4fbfa]'
              } ${isSelected ? 'shadow-md ring-2 ring-[#0f2322]' : 'opacity-90 hover:opacity-100'}`}
            >
              <AudienceCardBody item={item} />
              <button
                type="button"
                aria-pressed={isSelected}
                aria-label={`Show ${item.label}`}
                onClick={() => onSelect(item.index)}
                className="absolute inset-0 rounded-3xl"
              />
            </article>
          );
        })}
      </div>
    </div>
  );
}

export function AudienceSection() {
  const [activeIndex, setActiveIndex] = useState(1);
  const [userLocked, setUserLocked] = useState(false);
  const [dragging, setDragging] = useState(false);

  const { ref: sectionRef, inView } = useInView<HTMLElement>('280px');
  const reduced = useReducedMotion();
  const webgl = useWebGLSupport();
  const tier = useQualityTier();
  const wide = useMinWidth(1024);
  const show3D = webgl && !reduced && wide;

  const dragOffsetRef = useRef(0);
  const dragStartXRef = useRef<number | null>(null);

  useEffect(() => {
    if (userLocked) return;
    let frame = 0;

    const update = () => {
      frame = 0;
      const node = sectionRef.current;
      if (!node) return;
      const rect = node.getBoundingClientRect();
      const vh = window.innerHeight || 800;
      const progress = Math.max(
        0,
        Math.min(0.999, (vh * 0.72 - rect.top) / (vh * 0.55 + rect.height * 0.5)),
      );
      const nextIndex = Math.min(
        AUDIENCE_ITEMS.length - 1,
        Math.floor(progress * AUDIENCE_ITEMS.length),
      );
      setActiveIndex((previous) => (previous === nextIndex ? previous : nextIndex));
    };

    const onScroll = () => {
      if (frame) return;
      frame = requestAnimationFrame(update);
    };

    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      if (frame) cancelAnimationFrame(frame);
      window.removeEventListener('scroll', onScroll);
    };
  }, [sectionRef, userLocked]);

  function selectPanel(index: number) {
    setUserLocked(true);
    setActiveIndex((index + AUDIENCE_ITEMS.length) % AUDIENCE_ITEMS.length);
  }

  return (
    <section
      ref={sectionRef}
      id="audience"
      aria-labelledby="audience-heading"
      className="scroll-mt-24 bg-[#b4ede7] py-16 text-[#0f2322] sm:py-24"
    >
      <div className="shell">
        <div className="mx-auto max-w-2xl text-center">
          <h2
            id="audience-heading"
            className="text-[clamp(1.85rem,4vw,2.75rem)] font-bold leading-[1.08] text-[#0f2322]"
          >
            Built for individuals, businesses and developers.
          </h2>
          <p className="mt-3 text-[15px] text-[#244744]">
            Scroll, drag or select a panel to bring it to the centre.
          </p>
        </div>

        <div
          className="mt-8"
          onPointerDown={(event) => {
            dragStartXRef.current = event.clientX;
            setDragging(true);
          }}
          onPointerMove={(event) => {
            if (dragStartXRef.current === null) return;
            const dx = event.clientX - dragStartXRef.current;
            dragOffsetRef.current = Math.max(-0.8, Math.min(0.8, dx / 220));
          }}
          onPointerUp={() => {
            setDragging(false);
            if (dragStartXRef.current === null) return;
            if (dragOffsetRef.current > 0.22) selectPanel(activeIndex - 1);
            else if (dragOffsetRef.current < -0.22) selectPanel(activeIndex + 1);
            dragOffsetRef.current = 0;
            dragStartXRef.current = null;
          }}
          onPointerCancel={() => {
            setDragging(false);
            dragOffsetRef.current = 0;
            dragStartXRef.current = null;
          }}
          onPointerLeave={() => {
            setDragging(false);
            dragOffsetRef.current = 0;
            dragStartXRef.current = null;
          }}
        >
          {show3D ? (
            <div className="h-[380px] w-full touch-pan-y select-none sm:h-[440px]">
              <SceneBoundary
                fallback={
                  <AudienceStaticFallback
                    activeIndex={activeIndex}
                    onSelect={selectPanel}
                    reduced={reduced}
                  />
                }
              >
                <Suspense
                  fallback={
                    <AudienceStaticFallback
                      activeIndex={activeIndex}
                      onSelect={selectPanel}
                      reduced={reduced}
                    />
                  }
                >
                  <Audience3DScene
                    active={inView}
                    tier={tier}
                    items={AUDIENCE_ITEMS}
                    activeIndex={activeIndex}
                    dragOffsetRef={dragOffsetRef}
                    onSelect={selectPanel}
                    dragging={dragging}
                  />
                </Suspense>
              </SceneBoundary>
            </div>
          ) : (
            <AudienceStaticFallback
              activeIndex={activeIndex}
              onSelect={selectPanel}
              reduced={reduced}
            />
          )}
        </div>

        {/* Clean minimal centered switcher */}
        <div className="mt-5 flex flex-wrap items-center justify-center gap-3">
          <button
            type="button"
            aria-label="Previous audience panel"
            onClick={() => selectPanel(activeIndex - 1)}
            className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-[#0f2322]/20 bg-white/55 text-[#0f2322] transition hover:bg-white"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>

          <div className="flex flex-wrap justify-center gap-2">
            {AUDIENCE_ITEMS.map((item) => {
              const isSelected = item.index === activeIndex;
              return (
                <button
                  key={item.id}
                  type="button"
                  aria-pressed={isSelected}
                  onClick={() => selectPanel(item.index)}
                  style={{ backgroundColor: isSelected ? item.color : undefined }}
                  className={`min-h-11 rounded-full border px-4 py-1.5 text-xs font-bold transition ${
                    isSelected
                      ? item.darkText
                        ? 'border-[#0f2322] text-[#0f2322] shadow-sm'
                        : 'border-[#0f2322] text-[#f4fbfa] shadow-sm'
                      : 'border-[#0f2322]/20 bg-white/50 text-[#0f2322] hover:bg-white'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </div>

          <button
            type="button"
            aria-label="Next audience panel"
            onClick={() => selectPanel(activeIndex + 1)}
            className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-[#0f2322]/20 bg-white/55 text-[#0f2322] transition hover:bg-white"
          >
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>

        {/* Screen-reader & accessible text summary */}
        <div className="sr-only">
          {AUDIENCE_ITEMS.map((item) => (
            <div key={item.id}>
              <h3>{item.label}</h3>
              <p>{item.summary}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
