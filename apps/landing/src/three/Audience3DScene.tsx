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

function createAudienceCardTexture(item: AudiencePanelItem): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 560;
  canvas.height = 680;
  const ctx = canvas.getContext('2d');

  if (ctx) {
    const fg = item.darkText ? '#0f2322' : '#f4fbfa';
    const sub = item.darkText ? '#1c4440' : '#dcf6f2';
    const border = item.darkText ? 'rgba(15,35,34,0.22)' : 'rgba(244,251,250,0.28)';
    const pillBg = item.darkText ? 'rgba(255,255,255,0.48)' : 'rgba(255,255,255,0.14)';

    fillRound(ctx, 2, 2, 556, 676, 38, item.color, border, 4);

    // Top tag pill
    fillRound(ctx, 40, 40, 178, 40, 20, pillBg, border, 1.5);
    drawText(ctx, `0${item.index + 1} · ${item.label.toUpperCase()}`, 58, 66, {
      size: 15,
      weight: 700,
      color: fg,
    });

    // Main title
    drawText(ctx, item.label, 40, 146, {
      size: 42,
      weight: 700,
      color: fg,
    });

    // Headline wrapped cleanly across up to 3 lines
    const words = item.headline.split(' ');
    const lines: string[] = [];
    let current = '';
    for (const w of words) {
      if ((current + ' ' + w).trim().length <= 28) {
        current = (current + ' ' + w).trim();
      } else {
        lines.push(current);
        current = w;
      }
    }
    if (current) lines.push(current);

    lines.slice(0, 3).forEach((line, i) => {
      drawText(ctx, line, 40, 204 + i * 32, {
        size: 22,
        weight: 600,
        color: sub,
      });
    });

    // Clean summary
    const sumWords = item.summary.split(' ');
    const sumLines: string[] = [];
    let sCur = '';
    for (const w of sumWords) {
      if ((sCur + ' ' + w).trim().length <= 42) {
        sCur = (sCur + ' ' + w).trim();
      } else {
        sumLines.push(sCur);
        sCur = w;
      }
    }
    if (sCur) sumLines.push(sCur);

    sumLines.slice(0, 3).forEach((line, i) => {
      drawText(ctx, line, 40, 326 + i * 26, {
        size: 17,
        weight: 500,
        color: sub,
      });
    });

    // 3 crisp feature rows
    item.points.forEach((pt, idx) => {
      const y = 446 + idx * 62;
      fillRound(ctx, 40, y, 480, 48, 14, pillBg, border, 1.5);
      drawText(ctx, `•  ${pt}`, 60, y + 30, { size: 17, weight: 600, color: fg });
    });
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 4;
  return texture;
}

function AudienceCardMesh({
  item,
  offsetIndex,
  dragOffsetRef,
  onSelect,
}: {
  item: AudiencePanelItem;
  offsetIndex: number; // -1, 0, +1 relative to centered card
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

    // Centered card stays completely straight & front-facing; side cards tuck gently behind
    const targetX = posOffset * 1.95;
    const targetZ = 0.65 - Math.abs(posOffset) * 0.95;
    const targetY = -Math.abs(posOffset) * 0.08;
    const targetRotZ = -posOffset * 0.045;
    const targetScale = 1 - Math.min(0.16, Math.abs(posOffset) * 0.11);

    if (!initialized.current) {
      group.position.set(targetX, targetY, targetZ);
      group.rotation.set(0, 0, targetRotZ);
      group.scale.setScalar(targetScale);
      initialized.current = true;
      return;
    }

    const damp = 1 - Math.exp(-delta * 7);
    group.position.x = THREE.MathUtils.lerp(group.position.x, targetX, damp);
    group.position.y = THREE.MathUtils.lerp(group.position.y, targetY, damp);
    group.position.z = THREE.MathUtils.lerp(group.position.z, targetZ, damp);
    group.rotation.z = THREE.MathUtils.lerp(group.rotation.z, targetRotZ, damp);
    group.scale.setScalar(THREE.MathUtils.lerp(group.scale.x, targetScale, damp));
  });

  return (
    <group
      ref={groupRef}
      onClick={(e) => {
        e.stopPropagation();
        onSelect(item.index);
      }}
      onPointerOver={() => {
        document.body.style.cursor = 'pointer';
      }}
      onPointerOut={() => {
        document.body.style.cursor = 'auto';
      }}
    >
      {/* Subtle drop shadow plane */}
      <mesh position={[0.04, -0.05, -0.05]}>
        <planeGeometry args={[2.56, 3.1]} />
        <meshBasicMaterial color="#0f2322" transparent opacity={0.14} depthWrite={false} />
      </mesh>

      {/* Straight front-facing card */}
      <mesh position={[0, 0, 0]}>
        <planeGeometry args={[2.5, 3.04]} />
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
  const scale = Math.min(1.06, Math.max(0.66, (viewport.width - 0.3) / 7.2));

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

/**
 * Paints a short burst of frames when the centred panel changes or a drag ends.
 * While the deck is idle it stays on demand, so four large canvases do not
 * compete with page scrolling.
 */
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
      if (performance.now() - start < 850) frame = requestAnimationFrame(tick);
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
      dpr={tier === 'low' ? 1 : [1, 1.75]}
      camera={{ position: [0, 0, 8.6], fov: 26 }}
      gl={{ antialias: true, alpha: false, powerPreference: 'high-performance' }}
      style={{ background: '#b4ede7' }}
      aria-hidden="true"
    >
      <color attach="background" args={['#b4ede7']} />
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
