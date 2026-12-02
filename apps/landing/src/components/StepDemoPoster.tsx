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
    subtitle: 'GrowthOS is organising what you shared into one workspace.',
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
      className={`min-h-0 rounded-[10px] border border-[#0f2322]/10 bg-white p-2 sm:p-2.5 ${className}`}
    >
      <h4 className="text-[7.5px] font-bold uppercase tracking-[0.1em] text-[#1b7068] sm:text-[9px]">
        {title}
      </h4>
      <div className="mt-1 text-[8px] leading-[1.35] text-[#0f2322] sm:text-[9.5px]">
        {children}
      </div>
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
    muted: 'border-[#0f2322]/15 bg-[#f2faf9] text-[#3d5f5b]',
    gap: 'border-[#1b7068] bg-[#1b7068] text-[#f4fbfa]',
    opportunity: 'border-[#14b5a5]/50 bg-[#e4f7f4] text-[#1b7068]',
  }[tone];

  return (
    <span
      className={`inline-flex shrink-0 items-center rounded-full border px-1.5 py-0.5 text-[7px] font-bold leading-none sm:text-[8px] ${styles}`}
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
    <span className="inline-flex min-w-0 items-center gap-1 rounded-md border border-[#0f2322]/10 bg-[#f2faf9] px-1.5 py-1 text-[7px] font-semibold text-[#0f2322] sm:text-[8px]">
      <Icon className="h-2.5 w-2.5 shrink-0 text-[#1b7068]" aria-hidden="true" />
      <span className="truncate">{name}</span>
    </span>
  );
}

function FallbackBody({ kind }: { kind: StepDemoKind }) {
  if (kind === 'step1') {
    return (
      <div className="mt-1.5 grid min-h-0 flex-1 grid-rows-[auto_1fr] gap-1.5">
        <PreviewCard title="Your goal">
          <p className="text-[9px] font-semibold leading-snug sm:text-[11px]">
            Find 20 qualified prospects and identify why trial users drop off before day 7.
          </p>
          <div className="mt-1.5 flex flex-wrap items-center gap-1">
            <FileChip name="Q3_Pipeline_Export.csv" />
            <FileChip name="Onboarding_Notes.pdf" icon="pdf" />
            <span className="rounded-md border border-[#8cb8bf]/70 bg-white px-1.5 py-1 text-[7px] font-semibold text-[#1b7068] sm:text-[8px]">
              + Add context
            </span>
            <span className="ml-auto rounded-full bg-[#14b5a5] px-2 py-1 text-[7px] font-bold text-[#0f2322] sm:text-[8px]">
              Send →
            </span>
          </div>
        </PreviewCard>

        <PreviewCard title="GrowthOS · Starting point">
          <p className="text-[#3d5f5b]">Goal and 2 attachments received. Preparing your workspace:</p>
          <ul className="mt-1 space-y-0.5">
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
      <div className="mt-1.5 grid min-h-0 flex-1 grid-cols-[0.9fr_1.1fr] gap-1.5">
        <PreviewCard title="Sources">
          <ul className="space-y-1">
            <li className="flex items-center gap-1">
              <FileSpreadsheet className="h-2.5 w-2.5 shrink-0 text-[#1b7068]" aria-hidden="true" />
              <span className="truncate font-semibold">Q3_Pipeline_Export.csv</span>
            </li>
            <li className="flex items-center gap-1">
              <FileText className="h-2.5 w-2.5 shrink-0 text-[#1b7068]" aria-hidden="true" />
              <span className="truncate font-semibold">Onboarding_Notes.pdf</span>
            </li>
            <li className="flex items-center gap-1">
              <Check className="h-2.5 w-2.5 shrink-0 text-[#1b7068]" aria-hidden="true" />
              <span className="truncate font-semibold">Workspace profile</span>
            </li>
          </ul>
          <div className="mt-1.5">
            <div className="flex items-center justify-between text-[7px] text-[#3d5f5b]">
              <span>Context readiness</span>
              <span className="font-semibold text-[#1b7068]">Ready</span>
            </div>
            <div className="mt-0.5 h-1 rounded-full bg-[#0f2322]/10">
              <div className="h-1 w-[86%] rounded-full bg-[#14b5a5]" />
            </div>
          </div>
        </PreviewCard>

        <PreviewCard title="What GrowthOS understands">
          <dl className="space-y-1">
            {[
              ['Goal', 'Qualified prospects and earlier trial activation'],
              ['Audience', 'B2B teams evaluating onboarding'],
              ['Signals', 'Day-7 drop-off · unowned day-3 handoff'],
              ['Open question', 'Who should own the day-3 handoff?'],
            ].map(([label, value]) => (
              <div key={label}>
                <dt className="text-[6.5px] font-bold uppercase tracking-[0.08em] text-[#1b7068] sm:text-[7.5px]">
                  {label}
                </dt>
                <dd className="font-medium leading-tight">{value}</dd>
              </div>
            ))}
          </dl>
          <div className="mt-1.5 flex items-center gap-1 text-[7.5px] font-semibold text-[#1b7068]">
            <Check className="h-2.5 w-2.5" aria-hidden="true" />
            Saved to workspace
          </div>
        </PreviewCard>
      </div>
    );
  }

  if (kind === 'step3') {
    return (
      <div className="mt-1.5 grid min-h-0 flex-1 grid-cols-2 grid-rows-[auto_1fr] gap-1.5">
        <PreviewCard title="Performance indicators">
          <ul className="space-y-1">
            {[
              ['Pipeline coverage', 'Needs focus', 'progress'],
              ['Trial activation', 'Gap', 'gap'],
              ['Follow-through', 'Steady', 'done'],
            ].map(([label, status, tone]) => (
              <li key={label} className="flex items-center justify-between gap-1">
                <span className="truncate">{label}</span>
                <StatusPill tone={tone as 'progress' | 'gap' | 'done'}>{status}</StatusPill>
              </li>
            ))}
          </ul>
        </PreviewCard>

        <PreviewCard title="Primary growth gap">
          <p className="text-[8.5px] font-bold leading-snug sm:text-[10px]">
            Day-3 onboarding handoff
          </p>
          <p className="mt-0.5 text-[#3d5f5b]">
            No owner is assigned, so new trials stall before activation.
          </p>
          <div className="mt-1.5">
            <StatusPill tone="review">Needs review</StatusPill>
          </div>
        </PreviewCard>

        <PreviewCard title="Findings & opportunities" className="col-span-2">
          <ul className="space-y-1">
            <li className="flex items-center gap-1.5">
              <StatusPill tone="gap">Gap</StatusPill>
              <span className="truncate font-semibold">Onboarding handoff has no owner</span>
              <span className="ml-auto text-[7px] font-semibold text-[#1b7068]">Review</span>
            </li>
            <li className="flex items-center gap-1.5">
              <StatusPill tone="opportunity">Opportunity</StatusPill>
              <span className="truncate font-semibold">Re-engage the stalled trial cohort</span>
              <span className="ml-auto text-[7px] font-semibold text-[#1b7068]">Prepared</span>
            </li>
          </ul>
        </PreviewCard>
      </div>
    );
  }

  return (
    <div className="mt-1.5 flex min-h-0 flex-1 flex-col gap-1.5">
      <div className="flex items-center gap-2 rounded-[10px] border border-[#0f2322]/10 bg-white px-2 py-1.5">
        <div className="shrink-0">
          <p className="text-[6.5px] font-bold uppercase tracking-[0.08em] text-[#1b7068] sm:text-[7.5px]">
            Plan progress
          </p>
          <p className="text-[7px] font-semibold sm:text-[8px]">2 of 4 steps complete</p>
        </div>
        <div className="h-1 flex-1 rounded-full bg-[#0f2322]/10">
          <div className="h-1 w-1/2 rounded-full bg-[#14b5a5]" />
        </div>
        <span className="shrink-0 text-[6.5px] text-[#3d5f5b] sm:text-[7.5px]">
          Next review · this week
        </span>
      </div>

      <div className="grid min-h-0 flex-1 grid-cols-[1.35fr_0.85fr] gap-1.5">
        <PreviewCard title="Prioritised tasks">
          <ul className="space-y-1">
            {[
              ['Assign onboarding owner', 'Done', 'done'],
              ['Draft day-2 trial check-in', 'In progress', 'progress'],
              ['Send prospect outreach', 'Approval', 'review'],
            ].map(([label, status, tone]) => (
              <li key={label} className="flex items-center gap-1.5">
                <span
                  className={`h-1.5 w-1.5 shrink-0 rounded-full ${
                    status === 'Done' ? 'bg-[#14b5a5]' : 'border border-[#0f2322]/25 bg-white'
                  }`}
                />
                <span className="truncate font-semibold">{label}</span>
                <span className="ml-auto">
                  <StatusPill tone={tone as 'done' | 'progress' | 'review'}>{status}</StatusPill>
                </span>
              </li>
            ))}
          </ul>
        </PreviewCard>

        <PreviewCard title="Approval required">
          <p className="flex items-center gap-1 text-[7.5px] font-semibold text-[#1b7068]">
            <ShieldCheck className="h-2.5 w-2.5" aria-hidden="true" />
            Human review
          </p>
          <p className="mt-1 text-[6.5px] font-bold uppercase tracking-[0.08em] text-[#1b7068] sm:text-[7.5px]">
            Recommended next step
          </p>
          <p className="mt-0.5 font-bold leading-snug">Send prospect outreach</p>
          <p className="mt-0.5 text-[#3d5f5b]">
            This will contact prospects. GrowthOS will not send until you approve.
          </p>
          <div className="mt-1.5 flex gap-1">
            <span className="rounded-full bg-[#14b5a5] px-2 py-1 text-[7px] font-bold text-[#0f2322]">
              Approve
            </span>
            <span className="rounded-full border border-[#8cb8bf] px-2 py-1 text-[7px] font-bold text-[#1b7068]">
              Review
            </span>
          </div>
        </PreviewCard>
      </div>

      <div className="flex items-center justify-between gap-2 rounded-[10px] border border-[#0f2322]/10 bg-white px-2 py-1.5">
        <div>
          <p className="text-[6.5px] font-bold uppercase tracking-[0.08em] text-[#1b7068] sm:text-[7.5px]">
            Outcome tracking
          </p>
          <p className="text-[7px] text-[#3d5f5b] sm:text-[8px]">
            Baseline captured · measurement starts after approval
          </p>
        </div>
        <ArrowUpRight className="h-2.5 w-2.5 shrink-0 text-[#1b7068]" aria-hidden="true" />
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
      <div className="flex h-8 shrink-0 items-center justify-between gap-2 border-b border-[#0f2322]/10 bg-white px-2.5 sm:h-9">
        <div className="flex min-w-0 items-center gap-1.5">
          <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-[#14b5a5]" aria-hidden="true" />
          <span className="text-[9px] font-bold tracking-tight sm:text-[11px]">GrowthOS</span>
          <nav className="ml-2 hidden items-center gap-1.5 sm:flex" aria-label="Preview product navigation">
            {NAV.map((item) => (
              <span
                key={item}
                className={`rounded-full px-1.5 py-0.5 text-[7.5px] font-semibold ${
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
          className="flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-[#eaf4f5] text-[#1b7068] ring-1 ring-[#8cb8bf]/70"
          aria-hidden="true"
        >
          <User className="h-2.5 w-2.5" />
        </span>
      </div>

      <div className="flex min-h-0 flex-1 flex-col p-2.5 sm:p-3">
        <div>
          <p className="text-[10px] font-bold leading-tight sm:text-[13px]">{meta.title}</p>
          <p className="text-[7.5px] leading-tight text-[#3d5f5b] sm:text-[9px]">
            {meta.subtitle}
          </p>
        </div>
        <FallbackBody kind={kind} />
      </div>
    </div>
  );
}
