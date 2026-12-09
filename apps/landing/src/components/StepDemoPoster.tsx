import type { ReactNode } from 'react';
import { ArrowUpRight, Check, FileSpreadsheet, FileText, ShieldCheck, User } from 'lucide-react';
import type { StepDemoKind } from '@/three/stepScenes';

const STEP_META: Record<
  StepDemoKind,
  { nav: string; title: string; subtitle: string }
> = {
  step1: {
    nav: 'Ask',
    title: 'New request',
    subtitle: 'Tell GrowthOS what you want to achieve.',
  },
  step2: {
    nav: 'Context',
    title: 'Business context',
    subtitle: 'Organising what you shared into one workspace.',
  },
  step3: {
    nav: 'Intelligence',
    title: 'Intelligence',
    subtitle: 'Business overview, opportunities and growth gaps.',
  },
  step4: {
    nav: 'Execution',
    title: 'Execution plan',
    subtitle: 'Move reviewed findings into tracked, approved work.',
  },
};

const NAV = ['Ask', 'Context', 'Intelligence', 'Execution'];

function PreviewCard({
  title,
  children,
  className = '',
}: {
  title: string;
  children: ReactNode;
  className?: string;
}) {
  return (
    <section
      className={`min-h-0 rounded-xl border border-[#0f2322]/12 bg-white p-2.5 sm:p-3 ${className}`}
    >
      <h4 className="text-[10px] font-bold uppercase tracking-[0.08em] text-[#1b7068]">
        {title}
      </h4>
      <div className="mt-1 text-xs leading-snug text-[#0f2322]">{children}</div>
    </section>
  );
}

function StatusPill({
  children,
  tone = 'muted',
}: {
  children: ReactNode;
  tone?: 'done' | 'progress' | 'review' | 'muted' | 'gap' | 'opportunity';
}) {
  const styles = {
    done: 'border-[#14b5a5]/50 bg-[#e4f7f4] text-[#1b7068]',
    progress: 'border-[#8cb8bf]/70 bg-[#eaf4f5] text-[#1b7068]',
    review: 'border-[#8cb8bf] bg-white text-[#1b7068]',
    muted: 'border-[#0f2322]/15 bg-[#f2faf9] text-[#244744]',
    gap: 'border-[#1b7068] bg-[#1b7068] text-[#f4fbfa]',
    opportunity: 'border-[#14b5a5]/50 bg-[#e4f7f4] text-[#1b7068]',
  }[tone];

  return (
    <span
      className={`inline-flex shrink-0 items-center rounded-full border px-2 py-0.5 text-[10px] font-bold leading-none ${styles}`}
    >
      {children}
    </span>
  );
}

function FileChip({
  name,
  icon = 'sheet',
}: {
  name: string;
  icon?: 'sheet' | 'pdf';
}) {
  const Icon = icon === 'sheet' ? FileSpreadsheet : FileText;
  return (
    <span className="inline-flex min-w-0 items-center gap-1 rounded-md border border-[#0f2322]/12 bg-[#f2faf9] px-2 py-1 text-[10.5px] font-semibold text-[#0f2322]">
      <Icon className="h-3 w-3 shrink-0 text-[#1b7068]" aria-hidden="true" />
      <span className="truncate">{name}</span>
    </span>
  );
}

function FallbackBody({ kind }: { kind: StepDemoKind }) {
  if (kind === 'step1') {
    return (
      <div className="mt-2 grid min-h-0 flex-1 grid-rows-[auto_1fr] gap-2">
        <PreviewCard title="Your goal">
          <p className="text-[13px] font-semibold leading-snug">
            Find 20 qualified prospects and identify why trial users drop off before day 7.
          </p>
          <div className="mt-2 flex flex-wrap items-center gap-1.5">
            <FileChip name="Q3_Pipeline_Export.csv" />
            <FileChip name="Onboarding_Notes.pdf" icon="pdf" />
            <span className="ml-auto rounded-full bg-[#14b5a5] px-2.5 py-1 text-[10.5px] font-bold text-[#0f2322]">
              Send →
            </span>
          </div>
        </PreviewCard>

        <PreviewCard title="GrowthOS · Starting point">
          <p className="text-[#1e423e]">Goal and 2 attachments received. Preparing your workspace:</p>
          <ul className="mt-1 space-y-0.5 font-medium">
            <li>• Structure the pipeline export</li>
            <li>• Map onboarding drop-off signals</li>
            <li>• Prepare findings for review</li>
          </ul>
        </PreviewCard>
      </div>
    );
  }

  if (kind === 'step2') {
    return (
      <div className="mt-2 grid min-h-0 flex-1 grid-cols-1 gap-2 sm:grid-cols-[0.9fr_1.1fr]">
        <PreviewCard title="Sources">
          <ul className="space-y-1">
            <li className="flex items-center gap-1.5">
              <FileSpreadsheet className="h-3 w-3 shrink-0 text-[#1b7068]" aria-hidden="true" />
              <span className="truncate font-semibold">Q3_Pipeline_Export.csv</span>
            </li>
            <li className="flex items-center gap-1.5">
              <FileText className="h-3 w-3 shrink-0 text-[#1b7068]" aria-hidden="true" />
              <span className="truncate font-semibold">Onboarding_Notes.pdf</span>
            </li>
            <li className="flex items-center gap-1.5">
              <Check className="h-3 w-3 shrink-0 text-[#1b7068]" aria-hidden="true" />
              <span className="truncate font-semibold">Workspace profile</span>
            </li>
          </ul>
          <div className="mt-2">
            <div className="flex items-center justify-between text-[10px] text-[#1e423e]">
              <span>Context readiness</span>
              <span className="font-semibold text-[#1b7068]">Ready</span>
            </div>
            <div className="mt-1 h-1.5 rounded-full bg-[#0f2322]/10">
              <div className="h-1.5 w-[86%] rounded-full bg-[#14b5a5]" />
            </div>
          </div>
        </PreviewCard>

        <PreviewCard title="What GrowthOS understands">
          <dl className="space-y-1">
            {[
              ['Goal', 'Qualified prospects and earlier trial activation'],
              ['Signals', 'Day-7 drop-off · unowned day-3 handoff'],
              ['Open question', 'Who should own the day-3 handoff?'],
            ].map(([label, value]) => (
              <div key={label}>
                <dt className="text-[9.5px] font-bold uppercase tracking-[0.08em] text-[#1b7068]">
                  {label}
                </dt>
                <dd className="text-[11px] font-medium leading-tight">{value}</dd>
              </div>
            ))}
          </dl>
        </PreviewCard>
      </div>
    );
  }

  if (kind === 'step3') {
    return (
      <div className="mt-2 grid min-h-0 flex-1 grid-cols-1 gap-2 sm:grid-cols-2 sm:grid-rows-[auto_1fr]">
        <PreviewCard title="Performance indicators">
          <ul className="space-y-1">
            {[
              ['Pipeline coverage', 'Needs focus', 'progress'],
              ['Trial activation', 'Gap', 'gap'],
              ['Follow-through', 'Steady', 'done'],
            ].map(([label, status, tone]) => (
              <li key={label} className="flex items-center justify-between gap-1.5">
                <span className="truncate font-medium">{label}</span>
                <StatusPill tone={tone as 'progress' | 'gap' | 'done'}>{status}</StatusPill>
              </li>
            ))}
          </ul>
        </PreviewCard>

        <PreviewCard title="Primary growth gap">
          <p className="text-xs font-bold leading-snug">Day-3 onboarding handoff</p>
          <p className="mt-0.5 text-[11px] text-[#1e423e]">
            No owner assigned, so new trials stall before activation.
          </p>
          <div className="mt-1.5">
            <StatusPill tone="review">Needs review</StatusPill>
          </div>
        </PreviewCard>

        <PreviewCard title="Findings & opportunities" className="sm:col-span-2">
          <ul className="space-y-1">
            <li className="flex items-center gap-1.5">
              <StatusPill tone="gap">Gap</StatusPill>
              <span className="truncate font-semibold">Onboarding handoff has no owner</span>
              <span className="ml-auto text-[10px] font-semibold text-[#1b7068]">Review</span>
            </li>
            <li className="flex items-center gap-1.5">
              <StatusPill tone="opportunity">Opportunity</StatusPill>
              <span className="truncate font-semibold">Re-engage the stalled trial cohort</span>
              <span className="ml-auto text-[10px] font-semibold text-[#1b7068]">Prepared</span>
            </li>
          </ul>
        </PreviewCard>
      </div>
    );
  }

  return (
    <div className="mt-2 flex min-h-0 flex-1 flex-col gap-2">
      <div className="flex items-center gap-2 rounded-xl border border-[#0f2322]/12 bg-white px-2.5 py-2">
        <div className="shrink-0">
          <p className="text-[10px] font-bold uppercase tracking-[0.08em] text-[#1b7068]">
            Plan progress
          </p>
          <p className="text-[11px] font-semibold">2 of 4 complete</p>
        </div>
        <div className="h-1.5 flex-1 rounded-full bg-[#0f2322]/10">
          <div className="h-1.5 w-1/2 rounded-full bg-[#14b5a5]" />
        </div>
      </div>

      <div className="grid min-h-0 flex-1 grid-cols-1 gap-2 sm:grid-cols-[1.25fr_0.95fr]">
        <PreviewCard title="Prioritised tasks">
          <ul className="space-y-1">
            {[
              ['Assign onboarding owner', 'Done', 'done'],
              ['Draft day-2 check-in', 'In progress', 'progress'],
              ['Send prospect outreach', 'Approval', 'review'],
            ].map(([label, status, tone]) => (
              <li key={label} className="flex items-center gap-1.5">
                <span
                  className={`h-2 w-2 shrink-0 rounded-full ${
                    status === 'Done' ? 'bg-[#14b5a5]' : 'border border-[#0f2322]/25 bg-white'
                  }`}
                />
                <span className="truncate text-[11px] font-semibold">{label}</span>
                <span className="ml-auto">
                  <StatusPill tone={tone as 'done' | 'progress' | 'review'}>{status}</StatusPill>
                </span>
              </li>
            ))}
          </ul>
        </PreviewCard>

        <PreviewCard title="Approval required">
          <p className="flex items-center gap-1 text-[10.5px] font-semibold text-[#1b7068]">
            <ShieldCheck className="h-3 w-3" aria-hidden="true" />
            Human review
          </p>
          <p className="mt-1 text-xs font-bold leading-snug">Send prospect outreach</p>
          <p className="mt-0.5 text-[11px] text-[#1e423e]">
            GrowthOS will not send until you approve.
          </p>
          <div className="mt-1.5 flex gap-1.5">
            <span className="rounded-full bg-[#14b5a5] px-2.5 py-1 text-[10px] font-bold text-[#0f2322]">
              Approve
            </span>
            <span className="rounded-full border border-[#8cb8bf] px-2.5 py-1 text-[10px] font-bold text-[#1b7068]">
              Review
            </span>
          </div>
        </PreviewCard>
      </div>

      <div className="hidden items-center justify-between gap-2 rounded-xl border border-[#0f2322]/12 bg-white px-2.5 py-1.5 sm:flex">
        <p className="text-[10.5px] text-[#1e423e]">
          <strong className="text-[#1b7068]">Outcome tracking:</strong> Baseline captured ·
          measurement starts after approval
        </p>
        <ArrowUpRight className="h-3.5 w-3.5 shrink-0 text-[#1b7068]" aria-hidden="true" />
      </div>
    </div>
  );
}

/**
 * Accessible static representation of the same product surface shown in the
 * Three.js scene. Used when WebGL is unavailable or reduced motion is requested.
 */
export function StepDemoPoster({ kind }: { kind: StepDemoKind }) {
  const meta = STEP_META[kind];

  return (
    <div className="flex h-full w-full flex-col overflow-hidden rounded-2xl border border-[#0f2322]/10 bg-[#f5faf9] text-[#0f2322]">
      <div className="flex h-9 shrink-0 items-center justify-between gap-2 border-b border-[#0f2322]/10 bg-white px-3">
        <div className="flex min-w-0 items-center gap-2">
          <span className="h-2 w-2 shrink-0 rounded-full bg-[#14b5a5]" aria-hidden="true" />
          <span className="text-xs font-bold tracking-tight">GrowthOS</span>
          <nav
            className="ml-2 hidden items-center gap-1.5 sm:flex"
            aria-label="Preview product navigation"
          >
            {NAV.map((item) => (
              <span
                key={item}
                className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                  item === meta.nav
                    ? 'bg-[#e4f7f4] text-[#1b7068] ring-1 ring-[#14b5a5]/40'
                    : 'text-[#3d5f5b]'
                }`}
              >
                {item}
              </span>
            ))}
          </nav>
        </div>
        <span
          className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#eaf4f5] text-[#1b7068] ring-1 ring-[#8cb8bf]/70"
          aria-hidden="true"
        >
          <User className="h-3 w-3" />
        </span>
      </div>

      <div className="flex min-h-0 flex-1 flex-col p-3">
        <div>
          <p className="text-sm font-bold leading-tight">{meta.title}</p>
          <p className="text-[11px] leading-tight text-[#1e423e]">{meta.subtitle}</p>
        </div>
        <FallbackBody kind={kind} />
      </div>
    </div>
  );
}
