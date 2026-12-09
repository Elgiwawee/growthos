'use client';

import { useEffect, useMemo, useRef } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import type { QualityTier } from '@/lib/hooks';
import {
  getStepLoopProgress,
  MOBILE_PANEL_HEIGHT,
  MOBILE_PANEL_WIDTH,
  PANEL_HEIGHT,
  PANEL_WIDTH,
  stepDrawers,
  type StepDemoKind,
  type StepDemoLayout,
} from './stepScenes';

const WALKTHROUGH_PLAYBACK_SPEED = 1.15;

function useSceneCanvasTexture(
  painter: (ctx: CanvasRenderingContext2D, progress: number, layout: StepDemoLayout) => void,
  pixelWidth: number,
  pixelHeight: number,
  logicalWidth: number,
  logicalHeight: number,
  layout: StepDemoLayout,
  initialProgress: number,
) {
  const bundle = useMemo(() => {
    const canvas = document.createElement('canvas');
    canvas.width = pixelWidth;
    canvas.height = pixelHeight;
    const ctx = canvas.getContext('2d');
    const texture = new THREE.CanvasTexture(canvas);
    texture.colorSpace = THREE.SRGBColorSpace;
    texture.anisotropy = 4;
    texture.minFilter = THREE.LinearFilter;
    texture.magFilter = THREE.LinearFilter;
    texture.generateMipmaps = false;

    if (ctx) {
      ctx.setTransform(pixelWidth / logicalWidth, 0, 0, pixelHeight / logicalHeight, 0, 0);
      painter(ctx, initialProgress, layout);
      texture.needsUpdate = true;
    }
    return { canvas, ctx, texture };
  }, [initialProgress, layout, logicalHeight, logicalWidth, painter, pixelHeight, pixelWidth]);

  useEffect(() => {
    return () => {
      bundle.texture.dispose();
    };
  }, [bundle]);

  return bundle;
}

/**
 * Responsive product surface rendered smoothly at 60fps when visible.
 * Uses a dedicated mobile composition below 640px so text remains crisp and readable.
 */
function ProductStage({
  kind,
  active,
  layout,
  textureWidth,
  textureHeight,
  logicalWidth,
  logicalHeight,
  initialElapsed,
  onElapsedChange,
}: {
  kind: StepDemoKind;
  active: boolean;
  layout: StepDemoLayout;
  textureWidth: number;
  textureHeight: number;
  logicalWidth: number;
  logicalHeight: number;
  initialElapsed: number;
  onElapsedChange: (elapsed: number) => void;
}) {
  const config = stepDrawers[kind];
  const viewport = useThree((state) => state.viewport);
  const meshRef = useRef<THREE.Mesh>(null);
  const elapsed = useRef(initialElapsed);

  const bundle = useSceneCanvasTexture(
    config.drawAtProgress,
    textureWidth,
    textureHeight,
    logicalWidth,
    logicalHeight,
    layout,
    getStepLoopProgress(initialElapsed),
  );

  useFrame((_, delta) => {
    if (!active || !bundle.ctx) return;

    elapsed.current += Math.min(delta, 0.05) * WALKTHROUGH_PLAYBACK_SPEED;
    const progress = getStepLoopProgress(elapsed.current);
    config.drawAtProgress(bundle.ctx, progress, layout);
    bundle.texture.needsUpdate = true;
    onElapsedChange(elapsed.current);

    if (meshRef.current) {
      // Subtle breathing depth motion without tilting text enough to blur
      const pulse = Math.sin(elapsed.current * 1.6);
      meshRef.current.rotation.y = pulse * 0.012;
      meshRef.current.rotation.x = Math.cos(elapsed.current * 1.2) * 0.008;
    }
  });

  const aspect = logicalWidth / logicalHeight;
  const maxW = viewport.width * 0.99;
  const maxH = viewport.height * 0.99;
  const planeWidth = Math.min(maxW, maxH * aspect);
  const planeHeight = planeWidth / aspect;

  return (
    <mesh ref={meshRef}>
      <planeGeometry args={[planeWidth, planeHeight]} />
      <meshBasicMaterial map={bundle.texture} toneMapped={false} transparent />
    </mesh>
  );
}

export default function StepDemoCanvas({
  kind,
  active,
  tier,
  layout,
  initialElapsed,
  onElapsedChange,
}: {
  kind: StepDemoKind;
  active: boolean;
  tier: QualityTier;
  layout: StepDemoLayout;
  initialElapsed: number;
  onElapsedChange: (elapsed: number) => void;
}) {
  const cardBg = stepDrawers[kind].cardBg;
  const isMobile = layout === 'mobile';
  const logicalWidth = isMobile ? MOBILE_PANEL_WIDTH : PANEL_WIDTH;
  const logicalHeight = isMobile ? MOBILE_PANEL_HEIGHT : PANEL_HEIGHT;
  const textureWidth = isMobile ? (tier === 'low' ? 640 : 840) : tier === 'low' ? 880 : 1280;
  const textureHeight = Math.round(textureWidth * (logicalHeight / logicalWidth));

  return (
    <Canvas
      frameloop={active ? 'always' : 'never'}
      dpr={tier === 'low' ? 1 : [1, 2]}
      camera={{ position: [0, 0, 9.5], fov: 22 }}
      gl={{ antialias: true, alpha: false, powerPreference: 'high-performance' }}
      style={{ background: cardBg }}
      aria-hidden="true"
    >
      <color attach="background" args={[cardBg]} />
      <ProductStage
        kind={kind}
        active={active}
        layout={layout}
        textureWidth={textureWidth}
        textureHeight={textureHeight}
        logicalWidth={logicalWidth}
        logicalHeight={logicalHeight}
        initialElapsed={initialElapsed}
        onElapsedChange={onElapsedChange}
      />
    </Canvas>
  );
}
