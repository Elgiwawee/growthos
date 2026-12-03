'use client';

import { useEffect, useMemo, useRef } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import type { QualityTier } from '@/lib/hooks';
import {
  getStepLoopProgress,
  PANEL_HEIGHT,
  PANEL_WIDTH,
  stepDrawers,
  type StepDemoKind,
} from './stepScenes';

const WALKTHROUGH_PLAYBACK_SPEED = 1.25;

function useSceneCanvasTexture(
  painter: (ctx: CanvasRenderingContext2D, progress: number) => void,
  width: number,
  height: number,
  initialProgress: number,
) {
  const bundle = useMemo(() => {
    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d');
    const texture = new THREE.CanvasTexture(canvas);
    texture.colorSpace = THREE.SRGBColorSpace;
    texture.anisotropy = 4;
    texture.minFilter = THREE.LinearFilter;
    texture.magFilter = THREE.LinearFilter;
    texture.generateMipmaps = false;

    if (ctx) {
      ctx.setTransform(width / PANEL_WIDTH, 0, 0, height / PANEL_HEIGHT, 0, 0);
      painter(ctx, initialProgress);
      texture.needsUpdate = true;
    }
    return { canvas, ctx, texture };
  }, [height, initialProgress, painter, width]);

  useEffect(() => {
    return () => {
      bundle.texture.dispose();
    };
  }, [bundle]);

  return bundle;
}

/**
 * The UI remains one straight, front-facing surface. Its canvas texture is
 * repainted only while visible, so interaction sequences pause cleanly offscreen.
 */
function StraightProductStage({
  kind,
  active,
  textureWidth,
  textureHeight,
  initialElapsed,
  onElapsedChange,
}: {
  kind: StepDemoKind;
  active: boolean;
  textureWidth: number;
  textureHeight: number;
  initialElapsed: number;
  onElapsedChange: (elapsed: number) => void;
}) {
  const config = stepDrawers[kind];
  const invalidate = useThree((state) => state.invalidate);
  const elapsed = useRef(initialElapsed);

  const bundle = useSceneCanvasTexture(
    config.drawAtProgress,
    textureWidth,
    textureHeight,
    getStepLoopProgress(initialElapsed),
  );

  useEffect(() => {
    if (!active) return;

    let timer: number;
    const requestFrame = () => {
      timer = window.setTimeout(() => {
        invalidate();
        requestFrame();
      }, 1000 / 30);
    };

    invalidate();
    requestFrame();
    return () => window.clearTimeout(timer);
  }, [active, invalidate]);

  useFrame((_, delta) => {
    if (!active || !bundle.ctx) return;

    elapsed.current += Math.min(delta, 0.05) * WALKTHROUGH_PLAYBACK_SPEED;
    config.drawAtProgress(bundle.ctx, getStepLoopProgress(elapsed.current));
    bundle.texture.needsUpdate = true;
    onElapsedChange(elapsed.current);
  });

  return (
    <mesh>
      <planeGeometry args={[5.44, 3.4]} />
      <meshBasicMaterial map={bundle.texture} toneMapped={false} transparent />
    </mesh>
  );
}

export default function StepDemoCanvas({
  kind,
  active,
  tier,
  initialElapsed,
  onElapsedChange,
}: {
  kind: StepDemoKind;
  active: boolean;
  tier: QualityTier;
  initialElapsed: number;
  onElapsedChange: (elapsed: number) => void;
}) {
  const cardBg = stepDrawers[kind].cardBg;
  const textureWidth = tier === 'low' ? 768 : 1024;
  const textureHeight = Math.round(textureWidth * (PANEL_HEIGHT / PANEL_WIDTH));

  return (
    <Canvas
      frameloop="demand"
      dpr={tier === 'low' ? 1 : [1, 1.75]}
      // A low field of view keeps the surface rectangular and free of wide-angle distortion.
      camera={{ position: [0, 0, 9.9], fov: 22 }}
      gl={{ antialias: true, alpha: false, powerPreference: 'high-performance' }}
      style={{ background: cardBg }}
      aria-hidden="true"
    >
      <color attach="background" args={[cardBg]} />
      <StraightProductStage
        kind={kind}
        active={active}
        textureWidth={textureWidth}
        textureHeight={textureHeight}
        initialElapsed={initialElapsed}
        onElapsedChange={onElapsedChange}
      />
    </Canvas>
  );
}
