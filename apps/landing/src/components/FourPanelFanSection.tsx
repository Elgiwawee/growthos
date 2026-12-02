'use client';

import { lazy, Suspense, useEffect, useState } from 'react';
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

const ROTATION_MS = 6500;

function FanCardBody({ item, compact = false }: { item: FanPanelItem; compact?: boolean }) {
  const Icon = iconMap[item.id as keyof typeof iconMap];
  return (
    <>
      <div>
        <span className="font-mono text-[10px] font-bold uppercase tracking-[0.16em] opacity-80">
          0{item.index + 1} · {item.badge}
        </span>
        <h3 className={`mt-3 font-bold ${compact ? 'text-2xl' : 'text-xl'}`}>{item.title}</h3>
        <p className="mt-1.5 text-sm opacity-85">{item.subtitle}</p>
        {compact && (
          <p className="mt-4 text-sm leading-relaxed opacity-90">{item.detail}</p>
        )}
        <ul className="mt-4 space-y-2">
          {item.highlights.map((highlight) => (
            <li key={highlight} className="flex items-center gap-2 text-xs font-medium opacity-90">
              <span
                className="h-1.5 w-1.5 shrink-0 rounded-full bg-current opacity-70"
                aria-hidden="true"
              />
              {highlight}
            </li>
          ))}
        </ul>
      </div>
      <div className="mt-6 flex items-end justify-between gap-3">
        <span className="text-[11px] font-semibold opacity-75">{item.footnote}</span>
        <Icon className="h-6 w-6 shrink-0 opacity-90" aria-hidden="true" />
      </div>
    </>
  );
}

function FanStaticFallback({
  selectedId,
  onSelect,
  reduced,
}: {
  selectedId: string;
  onSelect: (id: string) => void;
  reduced: boolean;
}) {
  const activeItem = FAN_ITEMS.find((item) => item.id === selectedId) ?? FAN_ITEMS[0];

  return (
    <div>
      {/* Mobile: one readable card at a time, advanced automatically. */}
      <div className="sm:hidden">
        <motion.article
          key={activeItem.id}
          initial={reduced ? false : { opacity: 0.45 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.3 }}
          style={{ backgroundColor: activeItem.color }}
          className={`flex min-h-[250px] w-full flex-col justify-between rounded-3xl border p-6 text-left ${
            activeItem.darkText
              ? 'border-[#0f2322]/20 text-[#0f2322]'
              : 'border-white/25 text-[#f4fbfa]'
          }`}
        >
          <FanCardBody item={activeItem} compact />
        </motion.article>
      </div>

      {/* Tablet and desktop: all four pillars remain visible and selectable. */}
      <div className="hidden gap-4 sm:grid sm:grid-cols-2 lg:grid-cols-4">
        {FAN_ITEMS.map((item) => {
          const selected = item.id === selectedId;
          return (
            <article
              key={item.id}
              style={{ backgroundColor: item.color }}
              className={`relative flex min-h-[220px] flex-col justify-between rounded-3xl border p-6 text-left transition ${
                item.darkText
                  ? 'border-[#0f2322]/20 text-[#0f2322]'
                  : 'border-white/25 text-[#f4fbfa]'
              } ${selected ? 'shadow-md ring-2 ring-[#0f2322]' : 'opacity-90 hover:opacity-100'}`}
            >
              <FanCardBody item={item} />
              <button
                type="button"
                aria-pressed={selected}
                aria-label={`Show ${item.title}`}
                onClick={() => onSelect(item.id)}
                className="absolute inset-0 rounded-3xl"
              />
            </article>
          );
        })}
      </div>
    </div>
  );
}

export function FourPanelFanSection() {
  const [selectedId, setSelectedId] = useState<string>(FAN_ITEMS[0].id);
  const [paused, setPaused] = useState(false);
  const [pageVisible, setPageVisible] = useState(true);
  const { ref: sectionRef, inView } = useInView<HTMLElement>('280px');
  const reduced = useReducedMotion();
  const webgl = useWebGLSupport();
  const tier = useQualityTier();
  const wide = useMinWidth(1024);

  const activeItem = FAN_ITEMS.find((item) => item.id === selectedId) ?? FAN_ITEMS[0];
  const activeIndex = FAN_ITEMS.findIndex((item) => item.id === activeItem.id);
  const show3D = webgl && !reduced && wide;

  useEffect(() => {
    const onVisibility = () => setPageVisible(!document.hidden);
    onVisibility();
    document.addEventListener('visibilitychange', onVisibility);
    return () => document.removeEventListener('visibilitychange', onVisibility);
  }, []);

  useEffect(() => {
    if (reduced || !inView || paused || !pageVisible) return;

    const timer = window.setTimeout(() => {
      setSelectedId((previous) => {
        const index = FAN_ITEMS.findIndex((item) => item.id === previous);
        return FAN_ITEMS[(index + 1) % FAN_ITEMS.length].id;
      });
    }, ROTATION_MS);

    return () => window.clearTimeout(timer);
  }, [selectedId, reduced, inView, paused, pageVisible]);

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
          onMouseEnter={() => setPaused(true)}
          onMouseLeave={() => setPaused(false)}
          onFocusCapture={() => setPaused(true)}
          onBlurCapture={(event) => {
            const next = event.relatedTarget as Node | null;
            if (!next || !event.currentTarget.contains(next)) setPaused(false);
          }}
        >
          <div className="mt-8">
            {show3D ? (
              <div className="h-[320px] w-full sm:h-[400px] lg:h-[440px]">
                <SceneBoundary
                  fallback={
                    <FanStaticFallback
                      selectedId={selectedId}
                      onSelect={setSelectedId}
                      reduced={reduced}
                    />
                  }
                >
                  <Suspense
                    fallback={
                      <FanStaticFallback
                        selectedId={selectedId}
                        onSelect={setSelectedId}
                        reduced={reduced}
                      />
                    }
                  >
                    <Fan3DScene
                      active={inView}
                      tier={tier}
                      items={FAN_ITEMS}
                      selectedId={selectedId}
                      onSelect={setSelectedId}
                    />
                  </Suspense>
                </SceneBoundary>
              </div>
            ) : (
              <FanStaticFallback
                selectedId={selectedId}
                onSelect={setSelectedId}
                reduced={reduced}
              />
            )}
          </div>

          <div className="mx-auto mt-6 max-w-4xl rounded-3xl border border-[#0f2322]/15 bg-white/55 p-5 sm:p-6">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#0f2322]/10 pb-4">
              <div className="flex flex-wrap gap-2">
                {FAN_ITEMS.map((item) => {
                  const isSelected = item.id === selectedId;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      aria-pressed={isSelected}
                      aria-controls="fan-detail"
                      onClick={() => setSelectedId(item.id)}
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
      </div>
    </section>
  );
}
