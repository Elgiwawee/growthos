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
    <>
      <div>
        <div className="flex items-center justify-between">
          <Icon className="h-5 w-5" aria-hidden="true" />
          <span className="font-mono text-xs font-semibold">0{item.index + 1}</span>
        </div>
        <h3 className="mt-4 text-xl font-bold">{item.label}</h3>
        {(detailed || compact) && (
          <p className="mt-2 text-sm font-semibold leading-snug opacity-90">{item.headline}</p>
        )}
        {!compact && (
          <>
            <p className="mt-2 text-sm leading-relaxed opacity-90">{item.summary}</p>
            <ul className="mt-4 space-y-1.5 border-t border-current/15 pt-3 text-xs font-semibold">
              {item.points.map((point) => (
                <li key={point}>• {point}</li>
              ))}
            </ul>
          </>
        )}
      </div>
    </>
  );
}

function AudienceStaticFallback({
  activeIndex,
  reduced,
  dragging,
  dragOffset,
}: {
  activeIndex: number;
  reduced: boolean;
  dragging: boolean;
  dragOffset: number;
}) {
  return (
    <div className="relative mx-auto h-full w-full max-w-[960px]">
      {AUDIENCE_ITEMS.map((item, index) => {
        const selected = index === activeIndex;
        const slot = (index - activeIndex + AUDIENCE_ITEMS.length + 1) % AUDIENCE_ITEMS.length;
        const left = [
          'calc(50% - min(42%, 280px) - 18%)',
          'calc(50% - min(42%, 280px))',
          'calc(50% - min(42%, 280px) + 18%)',
        ][slot];
        if (!left) return null;

        return (
          <motion.article
            key={item.id}
            initial={false}
            animate={{
              left,
              top: selected ? 0 : 20,
              rotate: (slot - 1) * 7,
              x: dragOffset,
              y: selected ? -4 : 0,
              scale: selected ? 1 : 0.96,
              opacity: selected ? 1 : 0.85,
            }}
            transition={{ duration: dragging || reduced ? 0 : 0.65, ease: 'easeInOut' }}
            style={{
              backgroundColor: item.color,
              width: 'min(84%, 560px)',
              height: 'min(400px, calc(100% - 12px))',
              zIndex: selected ? 10 : slot + 1,
            }}
            className={`absolute rounded-3xl border p-5 text-left sm:p-6 ${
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
          className={`mt-8 h-[380px] w-full touch-pan-y select-none rounded-3xl cursor-grab active:cursor-grabbing focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0f2322] focus-visible:ring-offset-2 focus-visible:ring-offset-[#b4ede7] sm:h-[440px]`}
        >
          {show3D ? (
            <SceneBoundary
              fallback={
                <AudienceStaticFallback
                  activeIndex={activeIndex}
                  reduced={reduced}
                  dragging={fan.dragging}
                  dragOffset={fan.dragOffset}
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
            />
          )}
        </div>

        {/* Clean minimal centered switcher */}
        <div className="mt-5 flex flex-wrap items-center justify-center gap-3">
          <button
            type="button"
            aria-label="Previous audience panel"
            onClick={() => fan.selectIndex(activeIndex - 1)}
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
                  onClick={() => fan.selectIndex(item.index)}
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
            onClick={() => fan.selectIndex(activeIndex + 1)}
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
