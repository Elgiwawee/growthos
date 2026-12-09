'use client';

import { lazy, Suspense, useCallback, useRef } from 'react';
import {
  useInView,
  useMinWidth,
  useQualityTier,
  useReducedMotion,
  useWebGLSupport,
} from '@/lib/hooks';
import { SceneBoundary } from './SceneBoundary';
import { StepDemoPoster } from './StepDemoPoster';
import { stepDrawers, type StepDemoKind } from '@/three/stepScenes';

const StepDemoCanvas = lazy(() => import('@/three/StepDemoCanvas'));

const CAPTIONS: Record<StepDemoKind, string> = {
  step1:
    'GrowthOS Ask view: a business request with two attached context files and a prepared starting point.',
  step2:
    'GrowthOS Context view: uploaded sources organised into a business context that is saved to the workspace.',
  step3:
    'GrowthOS Intelligence view: performance indicators, a primary growth gap, findings and opportunities.',
  step4:
    'GrowthOS Execution view: prioritised tasks, a pending human approval and outcome tracking.',
};

export function ProductDemoFrame({ kind }: { kind: StepDemoKind }) {
  const { ref: mountRef, inView: nearViewport } = useInView<HTMLDivElement>('500px');
  const { ref: playRef, inView: isPlaying } = useInView<HTMLDivElement>('120px');
  const reduced = useReducedMotion();
  const webgl = useWebGLSupport();
  const tier = useQualityTier();
  const wide = useMinWidth(640);
  const elapsed = useRef(0);
  const onElapsedChange = useCallback((value: number) => {
    elapsed.current = value;
  }, []);
  const cardBg = stepDrawers[kind].cardBg;
  const layout = wide ? 'desktop' : 'mobile';

  return (
    <figure className="m-0">
      <div
        ref={mountRef}
        style={{ backgroundColor: cardBg }}
        className="relative h-[376px] w-full overflow-hidden rounded-2xl sm:h-auto sm:aspect-[16/10]"
        aria-label={CAPTIONS[kind]}
      >
        <div ref={playRef} className="absolute inset-0">
          {webgl && !reduced && nearViewport ? (
            <SceneBoundary fallback={<StepDemoPoster kind={kind} />}>
              <Suspense fallback={<StepDemoPoster kind={kind} />}>
                <StepDemoCanvas
                  kind={kind}
                  active={isPlaying}
                  tier={tier}
                  layout={layout}
                  initialElapsed={elapsed.current}
                  onElapsedChange={onElapsedChange}
                />
              </Suspense>
            </SceneBoundary>
          ) : (
            <StepDemoPoster kind={kind} />
          )}
        </div>
      </div>
      <figcaption className="sr-only">{CAPTIONS[kind]}</figcaption>
    </figure>
  );
}
