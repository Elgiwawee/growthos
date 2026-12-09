'use client';

import { useEffect, useMemo, useRef, type MutableRefObject } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import type { QualityTier } from '@/lib/hooks';
import { fillRound, text as drawText } from './panels';

export interface FanPanelItem {
  id: string;
  index: number;
  title: string;
  subtitle: string;
  detail: string;
  highlights: string[];
  footnote: string;
  color: string;
  darkText: boolean;
  badge: string;
}

function wrapCanvasLines(
  ctx: CanvasRenderingContext2D,
  value: string,
  maxWidth: number,
): string[] {
  const words = value.split(' ');
  const lines: string[] = [];
  let current = '';
  for (const word of words) {
    const candidate = (current + ' ' + word).trim();
    if (!current || ctx.measureText(candidate).width <= maxWidth) {
      current = candidate;
    } else {
      lines.push(current);
      current = word;
    }
  }
  if (current) lines.push(current);
  return lines;
}

function createFanCardTexture(item: FanPanelItem): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 640;
  canvas.height = 820;
  const ctx = canvas.getContext('2d');

  if (ctx) {
    ctx.scale(640 / 512, 820 / 656);

    const fg = item.darkText ? '#0f2322' : '#f4fbfa';
    const sub = item.darkText ? '#163b38' : '#daf5f1';
    const borderCol = item.darkText ? 'rgba(15, 35, 34, 0.22)' : 'rgba(244, 251, 250, 0.3)';
    const badgeBg = item.darkText ? 'rgba(255, 255, 255, 0.5)' : 'rgba(255, 255, 255, 0.15)';

    fillRound(ctx, 2, 2, 508, 652, 38, item.color, borderCol, 3.5);

    // Top badge
    fillRound(ctx, 36, 38, 198, 42, 21, badgeBg, borderCol, 1.5);
    drawText(ctx, `0${item.index + 1} · ${item.badge.toUpperCase()}`, 54, 65, {
      size: 18,
      weight: 700,
      color: fg,
    });

    // Title wrapped accurately with measureText
    ctx.font = '700 48px Inter, "Segoe UI", system-ui, -apple-system, sans-serif';
    const titleLines = wrapCanvasLines(ctx, item.title, 440).slice(0, 2);
    titleLines.forEach((line, idx) => {
      drawText(ctx, line, 36, 152 + idx * 54, { size: 48, weight: 700, color: fg });
    });

    // Subtitle wrapped accurately
    ctx.font = '500 27px Inter, "Segoe UI", system-ui, -apple-system, sans-serif';
    const subBaseY = titleLines.length > 1 ? 268 : 232;
    const subLines = wrapCanvasLines(ctx, item.subtitle, 440).slice(0, 2);
    subLines.forEach((line, idx) => {
      drawText(ctx, line, 36, subBaseY + idx * 34, { size: 27, weight: 500, color: sub });
    });

    // Divider
    ctx.beginPath();
    ctx.moveTo(36, 346);
    ctx.lineTo(476, 346);
    ctx.strokeStyle = borderCol;
    ctx.lineWidth = 1.5;
    ctx.stroke();

    // Capability lines
    item.highlights.slice(0, 3).forEach((highlight, index) => {
      const rowY = 402 + index * 52;
      ctx.beginPath();
      ctx.arc(48, rowY - 8, 10, 0, Math.PI * 2);
      ctx.fillStyle = badgeBg;
      ctx.fill();
      ctx.strokeStyle = borderCol;
      ctx.lineWidth = 1.5;
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(48, rowY - 8, 3.6, 0, Math.PI * 2);
      ctx.fillStyle = fg;
      ctx.fill();
      drawText(ctx, highlight, 72, rowY, { size: 25, weight: 600, color: fg });
    });

    // Footer line
    drawText(ctx, item.footnote, 36, 606, { size: 20, weight: 600, color: sub });
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 4;
  texture.minFilter = THREE.LinearFilter;
  texture.magFilter = THREE.LinearFilter;
  texture.generateMipmaps = false;
  return texture;
}

function FanCard({
  item,
  selectedIndex,
  slotOffset,
  dragOffsetRef,
  onSelect,
}: {
  item: FanPanelItem;
  selectedIndex: number;
  slotOffset: number;
  dragOffsetRef: MutableRefObject<number>;
  onSelect?: (index: number) => void;
}) {
  const groupRef = useRef<THREE.Group>(null);
  const initialized = useRef(false);
  const texture = useMemo(() => createFanCardTexture(item), [item]);

  useEffect(() => {
    return () => {
      texture.dispose();
    };
  }, [texture]);

  const isSelected = selectedIndex === item.index;
  const spread = 2.18;
  const targetX = slotOffset * spread;
  const arcDrop = Math.abs(slotOffset) ** 2 * 0.085;
  const targetY = -arcDrop + (isSelected ? 0.14 : 0);
  const targetZ = isSelected ? 0.34 : 0;
  const targetRotZ = -slotOffset * 0.065;
  const targetRotY = -slotOffset * 0.032;
  const targetScale = isSelected ? 1.05 : 0.99;

  useFrame((_, delta) => {
    const group = groupRef.current;
    if (!group) return;

    const goalX = targetX + dragOffsetRef.current * 1.25;
    if (!initialized.current) {
      group.position.set(goalX, targetY, targetZ);
      group.rotation.set(0, targetRotY, targetRotZ);
      group.scale.setScalar(targetScale);
      initialized.current = true;
      return;
    }

    const damp = 1 - Math.exp(-delta * 8);
    group.position.x = THREE.MathUtils.lerp(group.position.x, goalX, damp);
    group.position.y = THREE.MathUtils.lerp(group.position.y, targetY, damp);
    group.position.z = THREE.MathUtils.lerp(group.position.z, targetZ, damp);
    group.rotation.z = THREE.MathUtils.lerp(group.rotation.z, targetRotZ, damp);
    group.rotation.y = THREE.MathUtils.lerp(group.rotation.y, targetRotY, damp);
    group.scale.setScalar(THREE.MathUtils.lerp(group.scale.x, targetScale, damp));
  });

  return (
    <group
      ref={groupRef}
      onClick={(event) => {
        event.stopPropagation();
        if (Math.abs(dragOffsetRef.current) < 0.05) {
          onSelect?.(item.index);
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
        <planeGeometry args={[2.14, 2.74]} />
        <meshBasicMaterial map={texture} toneMapped={false} transparent />
      </mesh>
    </group>
  );
}

function FanStage({
  items,
  selectedIndex,
  dragOffsetRef,
  onSelect,
}: {
  items: FanPanelItem[];
  selectedIndex: number;
  dragOffsetRef: MutableRefObject<number>;
  onSelect?: (index: number) => void;
}) {
  const viewport = useThree((state) => state.viewport);
  const scale = Math.min(1.08, Math.max(0.58, (viewport.width - 0.24) / 8.75));

  return (
    <group scale={scale}>
      {items.map((item) => {
        const slot = (item.index - selectedIndex + items.length + 1) % items.length;
        return (
          <FanCard
            key={item.id}
            item={item}
            selectedIndex={selectedIndex}
            slotOffset={slot - 1.5}
            dragOffsetRef={dragOffsetRef}
            onSelect={onSelect}
          />
        );
      })}
    </group>
  );
}

/**
 * Paints frames cleanly until the curved fan finishes easing into its new position.
 */
function FanAnimationDriver({
  active,
  selectedIndex,
  dragging,
}: {
  active: boolean;
  selectedIndex: number;
  dragging: boolean;
}) {
  const invalidate = useThree((state) => state.invalidate);

  useEffect(() => {
    if (!active || dragging) return;
    let frame = 0;
    const start = performance.now();
    const tick = () => {
      invalidate();
      if (performance.now() - start < 1100) frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [active, dragging, selectedIndex, invalidate]);

  return null;
}

export default function Fan3DScene({
  active,
  tier,
  items,
  selectedIndex,
  dragOffsetRef,
  dragging,
  onSelect,
}: {
  active: boolean;
  tier: QualityTier;
  items: FanPanelItem[];
  selectedIndex: number;
  dragOffsetRef: MutableRefObject<number>;
  dragging: boolean;
  onSelect?: (index: number) => void;
}) {
  return (
    <Canvas
      frameloop={active ? (dragging ? 'always' : 'demand') : 'never'}
      dpr={tier === 'low' ? 1 : [1, 2]}
      camera={{ position: [0, 0, 6.4], fov: 28 }}
      gl={{ antialias: true, alpha: true, powerPreference: 'high-performance' }}
      style={{ background: 'transparent' }}
      aria-hidden="true"
    >
      <ambientLight intensity={1.18} />
      <directionalLight position={[4, 6, 8]} intensity={0.75} color="#ffffff" />
      <FanAnimationDriver active={active} selectedIndex={selectedIndex} dragging={dragging} />
      <FanStage
        items={items}
        selectedIndex={selectedIndex}
        dragOffsetRef={dragOffsetRef}
        onSelect={onSelect}
      />
    </Canvas>
  );
}
