'use client';

import { useEffect, useMemo } from 'react';
import { Canvas, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { fillRound, text as drawText } from './panels';
import type { QualityTier } from '@/lib/hooks';

export interface HeroPromptExample {
  id: string;
  label: string;
  prompt: string;
  agentReply: string;
  actionTag: string;
}

function wrapLines(
  ctx: CanvasRenderingContext2D,
  value: string,
  maxWidth: number,
): string[] {
  const words = value.split(' ');
  const lines: string[] = [];
  let line = '';

  for (const word of words) {
    const candidate = (line + ' ' + word).trim();
    if (!line || ctx.measureText(candidate).width <= maxWidth) {
      line = candidate;
    } else {
      lines.push(line);
      line = word;
    }
  }
  if (line) lines.push(line);
  return lines;
}

/**
 * A straight, front-facing prompt surface that can repaint each typing step.
 */
function drawPromptSurface(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  example: HeroPromptExample,
  promptText: string,
  typing: boolean,
) {
  ctx.clearRect(0, 0, width, height);

  fillRound(ctx, 4, 4, width - 8, height - 8, 24, '#f4fbfa', 'rgba(20,181,165,0.28)', 2);

  ctx.beginPath();
  ctx.arc(40, 40, 5, 0, Math.PI * 2);
  ctx.fillStyle = '#14b5a5';
  ctx.fill();
  drawText(ctx, `${example.label} · ${example.actionTag}`, 56, 46, {
    size: 16,
    weight: 700,
    color: '#1b7068',
  });

  ctx.font = '600 30px Inter, "Segoe UI", system-ui, -apple-system, sans-serif';
  const promptLines = wrapLines(
    ctx,
    promptText || 'Describe what you want GrowthOS to prepare',
    900,
  );
  promptLines.slice(0, 2).forEach((line, index) => {
    drawText(ctx, line, 40, 105 + index * 41, {
      size: 30,
      weight: 600,
      color: promptText ? '#0f2322' : '#6b8b87',
    });
  });

  if (typing) {
    const lastLine = promptLines[promptLines.length - 1] ?? '';
    const cursorX = promptText ? 40 + ctx.measureText(lastLine).width + 2 : 40;
    const cursorY = 84 + (promptLines.length - 1) * 41;
    ctx.strokeStyle = '#14b5a5';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(cursorX, cursorY);
    ctx.lineTo(cursorX, cursorY + 27);
    ctx.stroke();
  }

  drawText(ctx, example.agentReply, 40, 172, {
    size: 17,
    weight: 500,
    color: '#2d5753',
  });

  const chipY = 188;
  const chips = [
    { label: 'Pipeline export', width: 172 },
    { label: 'Onboarding notes', width: 186 },
  ];
  let chipX = 40;
  for (const chip of chips) {
    fillRound(ctx, chipX, chipY, chip.width, 34, 17, '#ffffff', 'rgba(15,35,34,0.14)', 1.2);
    ctx.beginPath();
    ctx.arc(chipX + 17, chipY + 17, 3.5, 0, Math.PI * 2);
    ctx.fillStyle = '#14b5a5';
    ctx.fill();
    drawText(ctx, chip.label, chipX + 29, chipY + 22, {
      size: 14.5,
      weight: 600,
      color: '#1b7068',
    });
    chipX += chip.width + 12;
  }

  fillRound(ctx, width - 172, chipY - 1, 132, 36, 18, '#14b5a5');
  drawText(ctx, 'Write  →', width - 106, chipY + 23, {
    size: 14.5,
    weight: 700,
    color: '#0f2322',
    align: 'center',
  });
}

function PromptCardMesh({
  example,
  active,
  promptText,
  typing,
}: {
  example: HeroPromptExample;
  active: boolean;
  promptText: string;
  typing: boolean;
}) {
  const invalidate = useThree((state) => state.invalidate);

  const { texture } = useMemo(() => {
    const canvas = document.createElement('canvas');
    canvas.width = 1024;
    canvas.height = 240;
    const ctx = canvas.getContext('2d');
    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = 4;
    tex.minFilter = THREE.LinearFilter;
    tex.magFilter = THREE.LinearFilter;
    tex.generateMipmaps = false;
    if (ctx) {
      drawPromptSurface(ctx, canvas.width, canvas.height, example, promptText, typing);
      tex.needsUpdate = true;
    }
    return { texture: tex };
    // The initial example only seeds the texture; updates are handled below.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    const canvas = texture.image as HTMLCanvasElement | undefined;
    const ctx = canvas?.getContext('2d');
    if (ctx && canvas) {
      drawPromptSurface(ctx, canvas.width, canvas.height, example, promptText, typing);
      texture.needsUpdate = true;
      invalidate();
    }
  }, [example, promptText, typing, texture, invalidate]);

  useEffect(() => {
    if (active) invalidate();
  }, [active, invalidate]);

  useEffect(() => {
    return () => {
      texture.dispose();
    };
  }, [texture]);

  return (
    <mesh>
      <planeGeometry args={[7.8, 1.83]} />
      <meshBasicMaterial map={texture} toneMapped={false} transparent />
    </mesh>
  );
}

export default function HeroPromptScene({
  active,
  tier,
  example,
  promptText,
  typing,
}: {
  active: boolean;
  tier: QualityTier;
  example: HeroPromptExample;
  promptText: string;
  typing: boolean;
}) {
  return (
    <Canvas
      frameloop={active ? 'demand' : 'never'}
      dpr={tier === 'low' ? 1 : [1, 1.75]}
      camera={{ position: [0, 0, 5], fov: 24 }}
      gl={{ antialias: true, alpha: true, powerPreference: 'low-power' }}
      style={{ background: 'transparent' }}
      aria-hidden="true"
    >
      <PromptCardMesh
        example={example}
        active={active}
        promptText={promptText}
        typing={typing}
      />
    </Canvas>
  );
}
