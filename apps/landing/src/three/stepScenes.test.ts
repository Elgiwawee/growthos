import { describe, expect, it } from 'vitest';
import {
  getStepLoopProgress,
  STEP_COMPLETE_HOLD_SECONDS,
  STEP_RESET_SECONDS,
  STEP_SEQUENCE_SECONDS,
} from './stepScenes';

describe('step scene playback', () => {
  it('advances through the complete walkthrough', () => {
    expect(getStepLoopProgress(0)).toBe(0);
    expect(getStepLoopProgress(STEP_SEQUENCE_SECONDS / 2)).toBeCloseTo(0.5);
    expect(getStepLoopProgress(STEP_SEQUENCE_SECONDS)).toBe(1);
  });

  it('holds the finished scene, eases back to ready, and loops', () => {
    const resetStart = STEP_SEQUENCE_SECONDS + STEP_COMPLETE_HOLD_SECONDS;
    const cycle = resetStart + STEP_RESET_SECONDS;

    expect(getStepLoopProgress(resetStart / 2 + STEP_SEQUENCE_SECONDS / 2)).toBe(1);
    expect(getStepLoopProgress(resetStart + STEP_RESET_SECONDS / 2)).toBeCloseTo(0.5);
    expect(getStepLoopProgress(cycle)).toBe(0);
  });
});
