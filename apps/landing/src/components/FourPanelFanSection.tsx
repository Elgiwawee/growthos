'use client';

import { lazy, Suspense } from 'react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { ArrowUpRight, CheckSquare, Compass, TrendingUp, Users } from 'lucide-react';
import {
  useInView,
  useMinWidth,
  useQualityTier,
  useReducedMotion,
  useWebGLSupport,
} from '@/lib/hooks';
import { useInteractiveFan } from '@/lib/useInteractiveFan';
import { SceneBoundary } from './SceneBoundary';
import { BrandIcon } from './BrandLogo';
import type { FanPanelItem } from '@/three/Fan3DScene';

const Fan3DScene = lazy(() => import('@/three/Fan3DScene'));

const FAN_ITEMS: FanPanelItem[] = [
  {
    id: 'opportunities',
    index: 0,
    title: 'Opportunities',
    badge: 'Discover',
    subtitle: 'Potential business opportunities',
    detail:
      'Surfaces underserved segments, pipeline openings and strategic moves backed by your connected context — without fabricating leads or metrics.',
    highlights: ['Underserved segments', 'Pipeline openings', 'Strategic moves'],
    footnote: 'Reviewed before outreach',
    color: '#14b5a5',
    darkText: true,
  },
  {
    id: 'tasks',
    index: 1,
    title: 'Tasks Implemented',
    badge: 'Execute',
    subtitle: 'Structured work prepared & tracked',
    detail:
      'Turns recommendations into prioritised tasks with clear owners, timelines and human approval boundaries before any external action runs.',
    highlights: ['Prioritised tasks', 'Owners & timelines', 'Approval gates'],
    footnote: 'Human approval at every gate',
    color: '#b4ede7',
    darkText: true,
  },
  {
    id: 'engagement',
    index: 2,
    title: 'Customer Engagement',
    badge: 'Engage',
    subtitle: 'Customer progress & follow-ups',
    detail:
      'Organises customer touchpoints, onboarding handoffs and drafted outreach so no qualified relationship stalls in silence.',
    highlights: ['Touchpoints mapped', 'Onboarding handoffs', 'Drafted outreach'],
    footnote: 'Drafts wait for your confirmation',
    color: '#1b7068',
    darkText: false,
  },
  {
    id: 'growth',
    index: 3,
    title: 'Business Growth',
    badge: 'Measure',
    subtitle: 'Growth & related performance',
    detail:
      'Connects diagnostic findings and completed actions to measurable operational outcomes in one auditable workspace.',
    highlights: ['Findings connected', 'Actions tracked', 'Outcomes reviewed'],
    footnote: 'Progress stays visible',
    color: '#8cb8bf',
    darkText: true,
  },
];

const iconMap = {
  opportunities: Compass,
  tasks: CheckSquare,
  engagement: Users,
  growth: TrendingUp,
} as const;

const FAN_MOBILE_SLOTS: Record<
  number,
  { left: string; top: number; rotation: number; scale: number; zIndex: number; opacity: number }
> = {
  0: { left: 'calc(50% - min(34vw, 130px))', top: 0, rotation: 0, scale: 1.02, zIndex: 20, opacity: 1 },
  1: { left: 'calc(50% - min(34vw, 130px) + 36%)', top: 18, rotation: 7, scale: 0.91, zIndex: 12, opacity: 0.92 },
  2: { left: 'calc(50% - min(34vw, 130px) + 12%)', top: 34, rotation: 11, scale: 0.82, zIndex: 5, opacity: 0.68 },
  3: { left: 'calc(50% - min(34vw, 130px) - 36%)', top: 18, rotation: -7, scale: 0.91, zIndex: 12, opacity: 0.92 },
};

function FanStaticFallback({
  selectedIndex,
  reduced,
  dragging,
  dragOffset,
  onSelect,
}: {
  selectedIndex: number;
  reduced: boolean;
  dragging: boolean;
  dragOffset: number;
  onSelect: (index: number) => void;
}) {
  return (
    <div
      aria-hidden="true"
      className="relative mx-auto h-full w-full max-w-[920px]"
    >
      {FAN_ITEMS.map((item, index) => {
        const selected = index === selectedIndex;
        const Icon = iconMap[item.id as keyof typeof iconMap];
        const rel = (index - selectedIndex + FAN_ITEMS.length) % FAN_ITEMS.length;
        const pos = FAN_MOBILE_SLOTS[rel];
        if (!pos) return null;

        return (
          <motion.article
            key={item.id}
            initial={false}
            onClick={() => onSelect(item.index)}
            animate={{
              left: pos.left,
              top: pos.top,
              rotate: pos.rotation,
              x: dragOffset,
              scale: pos.scale,
              opacity: pos.opacity,
            }}
            transition={{ duration: dragging || reduced ? 0 : 0.55, ease: 'easeOut' }}
            style={{
              backgroundColor: item.color,
              width: 'min(68vw, 260px)',
              height: 'min(290px, calc(100% - 24px))',
              zIndex: pos.zIndex,
            }}
            className={`absolute flex cursor-pointer flex-col justify-between rounded-3xl border p-5 text-left shadow-md ${
              item.darkText
                ? 'border-[#0f2322]/20 text-[#0f2322]'
                : 'border-white/25 text-[#f4fbfa]'
            } ${selected ? 'ring-2 ring-[#0f2322]' : ''}`}
          >
            <span className="inline-flex w-fit rounded-full border border-current/20 bg-white/20 px-2.5 py-1 font-mono text-[10px] font-bold uppercase tracking-[0.14em]">
              0{item.index + 1} · {item.badge}
            </span>
            <div>
              <h3 className="text-xl font-bold leading-tight sm:text-2xl">
                {item.title}
              </h3>
              <p className="mt-1.5 text-xs leading-snug opacity-90 sm:text-sm">
                {item.subtitle}
              </p>
              {selected && (
                <ul className="mt-3 space-y-1 border-t border-current/15 pt-2.5 text-[11px] font-semibold">
                  {item.highlights.map((hl) => (
                    <li key={hl}>• {hl}</li>
                  ))}
                </ul>
              )}
            </div>
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-semibold opacity-85">{item.footnote}</span>
              <Icon className="h-5 w-5 shrink-0 opacity-90" aria-hidden="true" />
            </div>
          </motion.article>
        );
      })}
    </div>
  );
}

export function FourPanelFanSection() {
  const { ref: sectionRef, inView } = useInView<HTMLElement>('280px');
  const reduced = useReducedMotion();
  const webgl = useWebGLSupport();
  const tier = useQualityTier();
  const wide = useMinWidth(1024);
  const fan = useInteractiveFan({
    count: FAN_ITEMS.length,
    initialIndex: 0,
    active: inView,
    reduced,
  });
  const activeIndex = fan.selectedIndex;
  const activeItem = FAN_ITEMS[activeIndex] ?? FAN_ITEMS[0];
  const show3D = webgl && !reduced && wide;

  return (
    <section
      ref={sectionRef}
      aria-labelledby="fan-heading"
      className="bg-[#b4ede7] pb-16 pt-12 text-[#0f2322] sm:pb-24 sm:pt-16"
    >
      <div className="shell">
        <div className="mx-auto max-w-2xl text-center">
          <div className="inline-flex items-center gap-2 rounded-full border border-[#0f2322]/15 bg-white/45 px-3.5 py-1">
            <BrandIcon size={20} decorative />
            <span className="font-mono text-[11px] font-semibold uppercase tracking-[0.16em] text-[#1b7068]">
              Four Growth Pillars
            </span>
          </div>
          <h2
            id="fan-heading"
            className="mt-4 text-[clamp(1.75rem,3.8vw,2.6rem)] font-bold leading-tight text-[#0f2322]"
          >
            From opportunity discovery to measurable growth.
          </h2>
        </div>

        <div
          role="group"
          aria-roledescription="carousel"
          aria-label="Four Growth Pillars. Drag horizontally or use the left and right arrow keys to explore."
          aria-keyshortcuts="ArrowLeft ArrowRight Home End"
          tabIndex={0}
          onKeyDown={fan.onKeyDown}
          onPointerDown={fan.onPointerDown}
          onPointerMove={fan.onPointerMove}
          onPointerUp={fan.onPointerUp}
          onPointerCancel={fan.onPointerCancel}
          onWheel={fan.onWheel}
          className={`mt-8 w-full touch-pan-y select-none overflow-hidden rounded-3xl py-2 cursor-grab active:cursor-grabbing focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0f2322] focus-visible:ring-offset-2 focus-visible:ring-offset-[#b4ede7] ${
            show3D ? 'h-[360px] sm:h-[440px] lg:h-[520px] xl:h-[540px]' : 'h-[316px] sm:h-[330px]'
          }`}
        >
          {show3D ? (
            <SceneBoundary
              fallback={
                <FanStaticFallback
                  selectedIndex={activeIndex}
                  reduced={reduced}
                  dragging={fan.dragging}
                  dragOffset={fan.dragOffset}
                  onSelect={fan.selectIndex}
                />
              }
            >
              <Suspense
                fallback={
                  <FanStaticFallback
                    selectedIndex={activeIndex}
                    reduced={reduced}
                    dragging={fan.dragging}
                    dragOffset={fan.dragOffset}
                    onSelect={fan.selectIndex}
                  />
                }
              >
                <Fan3DScene
                  active={inView}
                  tier={tier}
                  items={FAN_ITEMS}
                  selectedIndex={activeIndex}
                  dragOffsetRef={fan.dragOffsetRef}
                  dragging={fan.dragging}
                  onSelect={fan.selectIndex}
                />
              </Suspense>
            </SceneBoundary>
          ) : (
            <FanStaticFallback
              selectedIndex={activeIndex}
              reduced={reduced}
              dragging={fan.dragging}
              dragOffset={fan.dragOffset}
              onSelect={fan.selectIndex}
            />
          )}
        </div>

          <div className="mx-auto mt-6 max-w-4xl rounded-3xl border border-[#0f2322]/15 bg-white/55 p-5 sm:p-6">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#0f2322]/10 pb-4">
              <div className="flex flex-wrap gap-2">
                {FAN_ITEMS.map((item) => {
                  const isSelected = item.index === activeIndex;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      aria-pressed={isSelected}
                      aria-controls="fan-detail"
                      onClick={() => fan.selectIndex(item.index)}
                      style={{ backgroundColor: isSelected ? item.color : undefined }}
                      className={`min-h-11 rounded-full border px-3.5 py-1.5 text-xs font-bold transition ${
                        isSelected
                          ? item.darkText
                            ? 'border-[#0f2322] text-[#0f2322] shadow-sm'
                            : 'border-[#0f2322] text-[#f4fbfa] shadow-sm'
                          : 'border-[#0f2322]/20 bg-white/60 text-[#0f2322] hover:bg-white'
                      }`}
                    >
                      {item.title}
                    </button>
                  );
                })}
              </div>

              <Link
                href={`/start?prompt=${encodeURIComponent(`Explore ${activeItem.title.toLowerCase()} for my business`)}`}
                className="inline-flex min-h-11 items-center gap-1.5 text-xs font-bold text-[#1b7068] hover:underline"
              >
                Open in workspace
                <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
              </Link>
            </div>

            <div
              id="fan-detail"
              className="mt-4 flex min-h-[76px] flex-col gap-2 sm:min-h-[58px] sm:flex-row sm:items-baseline sm:justify-between"
            >
              <motion.p
                key={activeItem.id}
                initial={reduced ? false : { opacity: 0.35 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.35, ease: 'easeOut' }}
                className="max-w-3xl text-sm leading-relaxed text-[#0f2322]"
              >
                {activeItem.detail}
              </motion.p>
              <span className="shrink-0 font-mono text-[10px] uppercase tracking-[0.15em] text-[#1b7068]">
                0{activeIndex + 1} / 04
              </span>
            </div>
          </div>
      </div>
    </section>
  );
}
