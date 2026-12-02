'use client';

import { useEffect, useMemo, useRef } from 'react';
import { Canvas, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import type { QualityTier } from '@/lib/hooks';
import { PANEL_HEIGHT, PANEL_WIDTH, stepDrawers, type StepDemoKind } from './stepScenes';

function useStaticCanvasTexture(
  painter: (ctx: CanvasRenderingContext2D) => void,
  width: number,
  height: number,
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
      painter(ctx);
      texture.needsUpdate = true;
    }
    return { canvas, ctx, texture };
    // The painter is a stable module-level renderer for a fixed kind.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [width, height]);

  useEffect(() => {
    return () => {
      bundle.texture.dispose();
    };
  }, [bundle]);

  return bundle;
}

/**
 * One straight, front-facing product surface. The interface is drawn once into
 * a canvas texture at full logical resolution, then displayed as a single plane
 * with consistent margins. No floating overlays, skewing or stacked panels
 * obscure the interface, and no GPU time is spent on motion nobody is reading.
 */
function StraightProductStage({
  kind,
  active,
  textureWidth,
  textureHeight,
}: {
  kind: StepDemoKind;
  active: boolean;
  textureWidth: number;
  textureHeight: number;
}) {
  const config = stepDrawers[kind];
  const invalidate = useThree((state) => state.invalidate);
  const mounted = useRef(false);

  const bundle = useStaticCanvasTexture(config.draw, textureWidth, textureHeight);

  useEffect(() => {
    if (active) invalidate();
  }, [active, invalidate]);

  useEffect(() => {
    if (mounted.current) invalidate();
    mounted.current = true;
  }, [invalidate]);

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
}: {
  kind: StepDemoKind;
  active: boolean;
  tier: QualityTier;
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
      />
    </Canvas>
  );
}
