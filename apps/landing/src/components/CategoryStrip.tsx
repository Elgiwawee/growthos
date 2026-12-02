import {
  Briefcase,
  Calendar,
  Compass,
  FileSearch,
  Layers,
  Mail,
  PiggyBank,
  Sparkles,
  TrendingUp,
  UserCheck,
  Workflow,
  Zap,
  type LucideIcon,
} from 'lucide-react';

interface CategoryItem {
  label: string;
  Icon: LucideIcon;
  highlight?: boolean;
}

const ROW_ONE: CategoryItem[] = [
  { label: 'Opportunities', Icon: Compass },
  { label: 'Growth', Icon: TrendingUp, highlight: true },
  { label: 'Reduce Costs', Icon: PiggyBank },
  { label: 'Market Gaps', Icon: FileSearch, highlight: true },
  { label: 'Lead Discovery', Icon: Sparkles },
  { label: 'Opportunities', Icon: Compass },
  { label: 'Growth', Icon: TrendingUp, highlight: true },
  { label: 'Reduce Costs', Icon: PiggyBank },
];

const ROW_TWO: CategoryItem[] = [
  { label: 'Management', Icon: Workflow, highlight: true },
  { label: 'Emails', Icon: Mail },
  { label: 'Meetings', Icon: Calendar, highlight: true },
  { label: 'Jobs', Icon: Briefcase },
  { label: 'Client Follow-ups', Icon: UserCheck, highlight: true },
  { label: 'Management', Icon: Workflow },
  { label: 'Emails', Icon: Mail, highlight: true },
  { label: 'Meetings', Icon: Calendar },
];

const ROW_THREE: CategoryItem[] = [
  { label: 'Opportunities', Icon: Compass, highlight: true },
  { label: 'Growth', Icon: TrendingUp },
  { label: 'Reduce Costs', Icon: PiggyBank, highlight: true },
  { label: 'Resources', Icon: Layers },
  { label: 'Execution', Icon: Zap, highlight: true },
  { label: 'Opportunities', Icon: Compass },
  { label: 'Growth', Icon: TrendingUp, highlight: true },
  { label: 'Reduce Costs', Icon: PiggyBank },
];

function StripTrack({
  items,
  direction,
}: {
  items: CategoryItem[];
  direction: 'left' | 'right';
}) {
  const animClass = direction === 'left' ? 'marquee-track-left' : 'marquee-track-right';

  const renderGroup = (keyPrefix: string) => (
    <div className="flex shrink-0 items-center">
      {items.map((item, idx) => {
        const Icon = item.Icon;
        return (
          <span key={`${keyPrefix}-${item.label}-${idx}`} className="flex items-center">
            <span
              className={`inline-flex items-center gap-2.5 whitespace-nowrap px-4 py-1 text-[15px] tracking-tight sm:text-[17px] ${
                item.highlight ? 'font-bold text-[#0f2322]' : 'font-medium text-[#244744]'
              }`}
            >
              <Icon className="h-4 w-4 text-[#1b7068]" aria-hidden="true" />
              {item.label}
            </span>
            <span className="mx-3 h-1 w-1 rounded-full bg-[#1b7068]/45" aria-hidden="true" />
          </span>
        );
      })}
    </div>
  );

  return (
    <div className="marquee-row relative overflow-hidden py-1.5">
      <div className={`${animClass} flex w-max`}>
        {renderGroup('a')}
        {renderGroup('b')}
      </div>
    </div>
  );
}

export function CategoryStrip() {
  return (
    <section
      aria-label="GrowthOS operational categories"
      className="relative border-y border-[#0f2322]/10 bg-[#b4ede7] py-10 sm:py-12"
    >
      <div className="space-y-3">
        <StripTrack items={ROW_ONE} direction="left" />
        <StripTrack items={ROW_TWO} direction="right" />
        <StripTrack items={ROW_THREE} direction="left" />
      </div>

      <div
        className="pointer-events-none absolute inset-y-0 left-0 w-14 bg-gradient-to-r from-[#b4ede7] to-transparent sm:w-28"
        aria-hidden="true"
      />
      <div
        className="pointer-events-none absolute inset-y-0 right-0 w-14 bg-gradient-to-l from-[#b4ede7] to-transparent sm:w-28"
        aria-hidden="true"
      />
    </section>
  );
}
