'use client';

import { lazy, Suspense } from 'react';
import { motion } from 'framer-motion';
import { Building2, ChevronLeft, ChevronRight, Code2, User } from 'lucide-react';
import {
  useInView,
  useMinWidth,
  useQualityTier,
  useReducedMotion,
  useWebGLSupport,
} from '@/lib/hooks';
import { useInteractiveFan } from '@/lib/useInteractiveFan';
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

function AudienceCardBody({
  item,
  detailed = false,
  compact = false,
}: {
  item: AudiencePanelItem;
  detailed?: boolean;
  compact?: boolean;
}) {
  const Icon = iconMap[item.id as keyof typeof iconMap];
  return (
    <div className="flex h-full flex-col justify-between">
      <div>
        <div className="flex items-center justify-between">
          <Icon className="h-5 w-5" aria-hidden="true" />
          <span className="font-mono text-xs font-semibold">0{item.index + 1}</span>
        </div>
        <h3 className="mt-3 text-xl font-bold sm:mt-4 sm:text-2xl">{item.label}</h3>
        {(detailed || compact) && (
          <p className="mt-2 text-[13.5px] font-semibold leading-snug opacity-95 sm:text-sm">
            {item.headline}
          </p>
        )}
        {!compact && (
          <p className="mt-2 text-[13px] leading-relaxed opacity-90 sm:text-sm">{item.summary}</p>
        )}
      </div>

      {!compact && (
        <ul className="mt-3 space-y-1.5 border-t border-current/15 pt-3 text-xs font-semibold">
          {item.points.map((point) => (
            <li key={point}>• {point}</li>
          ))}
        </ul>
      )}
    </div>
  );
}

function AudienceStaticFallback({
  activeIndex,
  reduced,
  dragging,
  dragOffset,
  onSelect,
}: {
  activeIndex: number;
  reduced: boolean;
  dragging: boolean;
  dragOffset: number;
  onSelect: (index: number) => void;
}) {
  return (
    <div className="relative mx-auto h-full w-full max-w-[960px]">
      {AUDIENCE_ITEMS.map((item, index) => {
        const selected = index === activeIndex;
        const slot = (index - activeIndex + AUDIENCE_ITEMS.length + 1) % AUDIENCE_ITEMS.length;
        const left = [
          'calc(50% - min(42%, 270px) - 17%)',
          'calc(50% - min(42%, 270px))',
          'calc(50% - min(42%, 270px) + 17%)',
        ][slot];
        if (!left) return null;

        return (
          <motion.article
            key={item.id}
            initial={false}
            onClick={() => onSelect(item.index)}
            animate={{
              left,
              top: selected ? 4 : 22,
              rotate: (slot - 1) * 7,
              x: dragOffset,
              y: selected ? -4 : 0,
              scale: selected ? 1 : 0.94,
              opacity: selected ? 1 : 0.88,
            }}
            transition={{ duration: dragging || reduced ? 0 : 0.55, ease: 'easeOut' }}
            style={{
              backgroundColor: item.color,
              width: 'min(84%, 540px)',
              height: 'min(410px, calc(100% - 20px))',
              zIndex: selected ? 10 : slot + 1,
            }}
            className={`absolute cursor-pointer rounded-3xl border p-5 text-left shadow-md sm:p-6 ${
              item.darkText
                ? 'border-[#0f2322]/20 text-[#0f2322]'
                : 'border-white/25 text-[#f4fbfa]'
            } ${selected ? 'ring-2 ring-[#0f2322]' : ''}`}
          >
            <AudienceCardBody item={item} detailed={selected} compact={!selected} />
          </motion.article>
        );
      })}
    </div>
  );
}

export function AudienceSection() {
  const { ref: sectionRef, inView } = useInView<HTMLElement>('280px');
  const reduced = useReducedMotion();
  const webgl = useWebGLSupport();
  const tier = useQualityTier();
  const wide = useMinWidth(1024);
  const fan = useInteractiveFan({
    count: AUDIENCE_ITEMS.length,
    initialIndex: 1,
    active: inView,
    reduced,
  });
  const activeIndex = fan.selectedIndex;
  const show3D = webgl && !reduced && wide;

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
            Panels rotate automatically. Drag or use the controls to explore.
          </p>
        </div>

        <div
          role="group"
          aria-roledescription="carousel"
          aria-label="Audience panels. Drag horizontally or use the left and right arrow keys to explore."
          aria-keyshortcuts="ArrowLeft ArrowRight Home End"
          tabIndex={0}
          onKeyDown={fan.onKeyDown}
          onPointerDown={fan.onPointerDown}
          onPointerMove={fan.onPointerMove}
          onPointerUp={fan.onPointerUp}
          onPointerCancel={fan.onPointerCancel}
          onWheel={fan.onWheel}
          className="mt-8 h-[418px] w-full touch-pan-y select-none overflow-hidden rounded-3xl py-2 cursor-grab active:cursor-grabbing focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0f2322] focus-visible:ring-offset-2 focus-visible:ring-offset-[#b4ede7] sm:h-[460px] lg:h-[510px]"
        >
          {show3D ? (
            <SceneBoundary
              fallback={
                <AudienceStaticFallback
                  activeIndex={activeIndex}
                  reduced={reduced}
                  dragging={fan.dragging}
                  dragOffset={fan.dragOffset}
                  onSelect={fan.selectIndex}
                />
              }
            >
              <Suspense
                fallback={
                  <AudienceStaticFallback
                    activeIndex={activeIndex}
                    reduced={reduced}
                    dragging={fan.dragging}
                    dragOffset={fan.dragOffset}
                    onSelect={fan.selectIndex}
                  />
                }
              >
                <Audience3DScene
                  active={inView}
                  tier={tier}
                  items={AUDIENCE_ITEMS}
                  activeIndex={activeIndex}
                  dragOffsetRef={fan.dragOffsetRef}
                  onSelect={fan.selectIndex}
                  dragging={fan.dragging}
                />
              </Suspense>
            </SceneBoundary>
          ) : (
            <AudienceStaticFallback
              activeIndex={activeIndex}
              reduced={reduced}
              dragging={fan.dragging}
              dragOffset={fan.dragOffset}
              onSelect={fan.selectIndex}
            />
          )}
        </div>

        {/* Clean minimal centered switcher */}
        <div className="mt-5 flex items-center justify-center gap-2 sm:gap-3">
          <button
            type="button"
            aria-label="Previous audience panel"
            onClick={() => fan.selectIndex(activeIndex - 1)}
            className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-[#0f2322]/20 bg-white/55 text-[#0f2322] transition hover:bg-white sm:h-11 sm:w-11"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>

          <div className="flex flex-wrap justify-center gap-1.5 sm:gap-2">
            {AUDIENCE_ITEMS.map((item) => {
              const isSelected = item.index === activeIndex;
              return (
                <button
                  key={item.id}
                  type="button"
                  aria-pressed={isSelected}
                  onClick={() => fan.selectIndex(item.index)}
                  style={{ backgroundColor: isSelected ? item.color : undefined }}
                  className={`min-h-10 rounded-full border px-3 py-1.5 text-xs font-bold transition sm:min-h-11 sm:px-4 ${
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
            onClick={() => fan.selectIndex(activeIndex + 1)}
            className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-[#0f2322]/20 bg-white/55 text-[#0f2322] transition hover:bg-white sm:h-11 sm:w-11"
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
