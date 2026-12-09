'use client';

import { useEffect, useMemo, useRef, type MutableRefObject } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import type { QualityTier } from '@/lib/hooks';
import { fillRound, text as drawText } from './panels';

export interface AudiencePanelItem {
  id: string;
  index: number;
  label: string;
  headline: string;
  summary: string;
  points: string[];
  color: string;
  darkText: boolean;
}

function wrapCanvasLines(
  ctx: CanvasRenderingContext2D,
  value: string,
  maxWidth: number,
): string[] {
  const words = value.split(' ');
  const lines: string[] = [];
  let current = '';
  for (const w of words) {
    const candidate = (current + ' ' + w).trim();
    if (!current || ctx.measureText(candidate).width <= maxWidth) {
      current = candidate;
    } else {
      lines.push(current);
      current = w;
    }
  }
  if (current) lines.push(current);
  return lines;
}

function createAudienceCardTexture(item: AudiencePanelItem): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 700;
  canvas.height = 850;
  const ctx = canvas.getContext('2d');

  if (ctx) {
    ctx.scale(700 / 560, 850 / 680);

    const fg = item.darkText ? '#0f2322' : '#f4fbfa';
    const sub = item.darkText ? '#163d3a' : '#dcf6f2';
    const border = item.darkText ? 'rgba(15,35,34,0.22)' : 'rgba(244,251,250,0.28)';
    const pillBg = item.darkText ? 'rgba(255,255,255,0.5)' : 'rgba(255,255,255,0.14)';

    fillRound(ctx, 2, 2, 556, 676, 38, item.color, border, 3.5);

    // Top tag pill
    fillRound(ctx, 40, 38, 192, 40, 20, pillBg, border, 1.5);
    drawText(ctx, `0${item.index + 1} · ${item.label.toUpperCase()}`, 58, 64, {
      size: 15,
      weight: 700,
      color: fg,
    });

    // Main title
    drawText(ctx, item.label, 40, 142, {
      size: 42,
      weight: 700,
      color: fg,
    });

    // Headline wrapped cleanly using measureText
    ctx.font = '600 22px Inter, "Segoe UI", system-ui, -apple-system, sans-serif';
    const headlineLines = wrapCanvasLines(ctx, item.headline, 476).slice(0, 2);
    headlineLines.forEach((line, i) => {
      drawText(ctx, line, 40, 194 + i * 31, {
        size: 22,
        weight: 600,
        color: sub,
      });
    });

    // Clean summary wrapped with measureText (up to 4 lines, zero truncation)
    ctx.font = '500 17.5px Inter, "Segoe UI", system-ui, -apple-system, sans-serif';
    const sumLines = wrapCanvasLines(ctx, item.summary, 476).slice(0, 4);
    const sumStartY = headlineLines.length > 1 ? 276 : 248;
    sumLines.forEach((line, i) => {
      drawText(ctx, line, 40, sumStartY + i * 26, {
        size: 17.5,
        weight: 500,
        color: sub,
      });
    });

    // 3 crisp feature rows
    item.points.forEach((pt, idx) => {
      const y = 446 + idx * 64;
      fillRound(ctx, 40, y, 480, 50, 15, pillBg, border, 1.5);
      drawText(ctx, `•  ${pt}`, 60, y + 31, { size: 17.5, weight: 600, color: fg });
    });
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 4;
  texture.minFilter = THREE.LinearFilter;
  texture.magFilter = THREE.LinearFilter;
  texture.generateMipmaps = false;
  return texture;
}

function AudienceCardMesh({
  item,
  offsetIndex,
  dragOffsetRef,
  onSelect,
}: {
  item: AudiencePanelItem;
  offsetIndex: number;
  dragOffsetRef: MutableRefObject<number>;
  onSelect: (index: number) => void;
}) {
  const groupRef = useRef<THREE.Group>(null);
  const initialized = useRef(false);
  const texture = useMemo(() => createAudienceCardTexture(item), [item]);

  useEffect(() => {
    return () => {
      texture.dispose();
    };
  }, [texture]);

  useFrame((_, delta) => {
    const group = groupRef.current;
    if (!group) return;
    const posOffset = offsetIndex + dragOffsetRef.current;

    // Centered card stays front-facing; side cards arc smoothly behind
    const targetX = posOffset * 2.25;
    const targetZ = 0.72 - Math.abs(posOffset) * 0.92;
    const targetY = -Math.abs(posOffset) * 0.09;
    const targetRotZ = -posOffset * 0.055;
    const targetRotY = -posOffset * 0.035;
    const targetScale = 1 - Math.min(0.15, Math.abs(posOffset) * 0.1);

    if (!initialized.current) {
      group.position.set(targetX, targetY, targetZ);
      group.rotation.set(0, targetRotY, targetRotZ);
      group.scale.setScalar(targetScale);
      initialized.current = true;
      return;
    }

    const damp = 1 - Math.exp(-delta * 8);
    group.position.x = THREE.MathUtils.lerp(group.position.x, targetX, damp);
    group.position.y = THREE.MathUtils.lerp(group.position.y, targetY, damp);
    group.position.z = THREE.MathUtils.lerp(group.position.z, targetZ, damp);
    group.rotation.z = THREE.MathUtils.lerp(group.rotation.z, targetRotZ, damp);
    group.rotation.y = THREE.MathUtils.lerp(group.rotation.y, targetRotY, damp);
    group.scale.setScalar(THREE.MathUtils.lerp(group.scale.x, targetScale, damp));
  });

  return (
    <group
      ref={groupRef}
      onClick={(e) => {
        e.stopPropagation();
        if (Math.abs(dragOffsetRef.current) < 0.05) {
          onSelect(item.index);
        }
      }}
      onPointerOver={() => {
        document.body.style.cursor = 'pointer';
      }}
      onPointerOut={() => {
        document.body.style.cursor = 'auto';
      }}
    >
      <mesh position={[0, 0, 0]}>
        <planeGeometry args={[2.64, 3.2]} />
        <meshBasicMaterial map={texture} toneMapped={false} transparent />
      </mesh>
    </group>
  );
}

function AudienceStage({
  items,
  activeIndex,
  dragOffsetRef,
  onSelect,
}: {
  items: AudiencePanelItem[];
  activeIndex: number;
  dragOffsetRef: MutableRefObject<number>;
  onSelect: (index: number) => void;
}) {
  const viewport = useThree((s) => s.viewport);
  const scale = Math.min(
    1.04,
    Math.max(0.64, Math.min((viewport.width - 0.3) / 7.5, (viewport.height - 0.35) / 3.55)),
  );

  return (
    <group scale={scale}>
      {items.map((item) => {
        let rel = item.index - activeIndex;
        if (rel > 1) rel -= items.length;
        if (rel < -1) rel += items.length;
        return (
          <AudienceCardMesh
            key={item.id}
            item={item}
            offsetIndex={rel}
            dragOffsetRef={dragOffsetRef}
            onSelect={onSelect}
          />
        );
      })}
    </group>
  );
}

function AudienceAnimationDriver({
  active,
  activeIndex,
  dragging,
}: {
  active: boolean;
  activeIndex: number;
  dragging: boolean;
}) {
  const invalidate = useThree((state) => state.invalidate);

  useEffect(() => {
    if (!active) return;
    let frame = 0;
    const start = performance.now();
    const tick = () => {
      invalidate();
      if (performance.now() - start < 1100) frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [active, activeIndex, dragging, invalidate]);

  return null;
}

export default function Audience3DScene({
  active,
  tier,
  items,
  activeIndex,
  dragOffsetRef,
  onSelect,
  dragging,
}: {
  active: boolean;
  tier: QualityTier;
  items: AudiencePanelItem[];
  activeIndex: number;
  dragOffsetRef: MutableRefObject<number>;
  onSelect: (index: number) => void;
  dragging: boolean;
}) {
  return (
    <Canvas
      frameloop={active ? (dragging ? 'always' : 'demand') : 'never'}
      dpr={tier === 'low' ? 1 : [1, 2]}
      camera={{ position: [0, 0, 9.0], fov: 26 }}
      gl={{ antialias: true, alpha: true, powerPreference: 'high-performance' }}
      style={{ background: 'transparent' }}
      aria-hidden="true"
    >
      <ambientLight intensity={1.2} />
      <AudienceAnimationDriver active={active} activeIndex={activeIndex} dragging={dragging} />
      <AudienceStage
        items={items}
        activeIndex={activeIndex}
        dragOffsetRef={dragOffsetRef}
        onSelect={onSelect}
      />
    </Canvas>
  );
}
