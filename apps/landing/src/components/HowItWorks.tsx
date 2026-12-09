import { ProductDemoFrame } from './ProductDemoFrame';
import type { StepDemoKind } from '@/three/stepScenes';

interface StepConfig {
  number: string;
  title: string;
  description: string;
  bgColor: string;
  darkText: boolean;
  kind: StepDemoKind;
}

const STEPS: StepConfig[] = [
  {
    number: '01',
    title: 'Tell GrowthOS what you want to achieve',
    description:
      'Describe your challenges, goals or business needs. GrowthOS gives you a starting point to explore what needs to be done.',
    bgColor: '#14b5a5',
    darkText: true,
    kind: 'step1',
  },
  {
    number: '02',
    title: 'Let GrowthOS understand your business',
    description:
      'GrowthOS analyses your information, builds context around your business and understands what matters to your goals.',
    bgColor: '#b4ede7',
    darkText: true,
    kind: 'step2',
  },
  {
    number: '03',
    title: 'Discover opportunities and growth gaps',
    description:
      'Uncover opportunities, identify challenges and gain actionable insights through intelligent business analysis.',
    bgColor: '#1b7068',
    darkText: false,
    kind: 'step3',
  },
  {
    number: '04',
    title: 'Turn insights into measurable growth',
    description:
      'Transform recommendations into organised actions, track progress and continuously improve your results.',
    bgColor: '#8cb8bf',
    darkText: true,
    kind: 'step4',
  },
];

export function HowItWorks() {
  return (
    <section
      id="how-it-works"
      aria-labelledby="how-it-works-heading"
      className="scroll-mt-24 bg-[#b4ede7] py-16 text-[#0f2322] sm:py-24"
    >
      <div className="shell">
        {/* Three separate coloured boxes matching Page 2 & Bounty proportions */}
        <div className="mx-auto max-w-2xl text-center">
          <h2
            id="how-it-works-heading"
            className="inline-flex flex-wrap items-center justify-center gap-2"
          >
            <span className="-rotate-2 rounded-xl bg-[#14b5a5] px-4 py-1.5 text-[clamp(1.35rem,3vw,2rem)] font-bold tracking-tight text-[#0f2322] shadow-sm">
              How
            </span>
            <span className="rotate-1 rounded-full border-2 border-[#1b7068] bg-[#b4ede7] px-4 py-1.5 text-[clamp(1.35rem,3vw,2rem)] font-bold tracking-tight text-[#0f2322] shadow-sm">
              It
            </span>
            <span className="-rotate-1 rounded-xl bg-[#1b7068] px-4 py-1.5 text-[clamp(1.35rem,3vw,2rem)] font-bold tracking-tight text-[#f4fbfa] shadow-sm">
              Works
            </span>
          </h2>

          <p className="mt-5 text-[clamp(1.25rem,3vw,2rem)] font-bold leading-tight tracking-tight text-[#0f2322]">
            Describe your issues, the agent will get it done
          </p>
          <p className="mt-2.5 text-xs font-medium text-[#244744]">
            One workspace from first request to reviewed action.
          </p>
        </div>

        {/* Vertical stack of 4 Bounty-proportioned cards with seamless Three.js backgrounds */}
        <div className="mt-12 space-y-6 sm:space-y-8">
          {STEPS.map((step) => (
            <article
              key={step.number}
              style={{ backgroundColor: step.bgColor }}
              className={`grid items-stretch gap-5 overflow-hidden rounded-3xl border p-4 shadow-card sm:gap-6 sm:p-8 lg:grid-cols-[0.38fr_0.62fr] lg:gap-8 lg:p-10 ${
                step.darkText
                  ? 'border-[#0f2322]/15 text-[#0f2322]'
                  : 'border-white/20 text-[#f4fbfa]'
              }`}
            >
              <div className="flex flex-col justify-between gap-6">
                <div>
                  <h3 className="text-[clamp(1.4rem,2.6vw,1.95rem)] font-bold leading-snug">
                    {step.title}
                  </h3>
                  <p
                    className={`mt-3 text-[15px] leading-relaxed ${
                      step.darkText ? 'text-[#153835]' : 'text-[#e0f6f3]'
                    }`}
                  >
                    {step.description}
                  </p>
                </div>

                <div className="flex items-end justify-between pt-2">
                  <span
                    className={`font-mono text-3xl font-bold tracking-tight sm:text-4xl ${
                      step.darkText ? 'text-[#0f2322]/80' : 'text-[#b4ede7]'
                    }`}
                  >
                    {step.number}
                  </span>
                </div>
              </div>

              <div className="min-w-0">
                <ProductDemoFrame kind={step.kind} />
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
