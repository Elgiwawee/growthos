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

const LOGICAL_WIDTH = 1200;
const LOGICAL_HEIGHT = 360;

/**
 * Crisp front-facing prompt card rendered on a high-DPI CanvasTexture that matches
 * the exact viewport aspect ratio so text never clips or scales awkwardly.
 */
function drawPromptSurface(
  ctx: CanvasRenderingContext2D,
  pixelWidth: number,
  pixelHeight: number,
  example: HeroPromptExample,
  promptText: string,
  typing: boolean,
) {
  ctx.save();
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.clearRect(0, 0, pixelWidth, pixelHeight);
  ctx.setTransform(pixelWidth / LOGICAL_WIDTH, 0, 0, pixelHeight / LOGICAL_HEIGHT, 0, 0);

  const padX = 44;
  fillRound(
    ctx,
    4,
    4,
    LOGICAL_WIDTH - 8,
    LOGICAL_HEIGHT - 8,
    30,
    '#f4fbfa',
    'rgba(20, 181, 165, 0.34)',
    2.2,
  );

  // Header badge row
  fillRound(ctx, padX, 28, 300, 34, 17, '#e4f7f4', 'rgba(20, 181, 165, 0.35)', 1.2);
  ctx.beginPath();
  ctx.arc(padX + 18, 45, 5, 0, Math.PI * 2);
  ctx.fillStyle = '#14b5a5';
  ctx.fill();
  drawText(ctx, `${example.label} · ${example.actionTag}`, padX + 32, 50, {
    size: 16,
    weight: 700,
    color: '#1b7068',
  });

  drawText(ctx, 'Click to customise', LOGICAL_WIDTH - padX, 50, {
    size: 14.5,
    weight: 600,
    color: '#3d5f5b',
    align: 'right',
  });

  // Main prompt text (2 clean lines with generous line height)
  ctx.font = '600 34px Inter, "Segoe UI", system-ui, -apple-system, sans-serif';
  const promptLines = wrapLines(
    ctx,
    promptText || 'Describe what you want GrowthOS to prepare',
    LOGICAL_WIDTH - padX * 2,
  );
  const visiblePromptLines = promptLines.slice(0, 2);
  visiblePromptLines.forEach((line, index) => {
    drawText(ctx, line, padX, 118 + index * 46, {
      size: 34,
      weight: 600,
      color: promptText ? '#0f2322' : '#6b8b87',
    });
  });

  if (typing) {
    const lastIdx = Math.max(0, visiblePromptLines.length - 1);
    const lastLine = visiblePromptLines[lastIdx] ?? '';
    const cursorX = promptText ? padX + ctx.measureText(lastLine).width + 4 : padX;
    const cursorY = 90 + lastIdx * 46;
    ctx.strokeStyle = '#14b5a5';
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.moveTo(cursorX, cursorY);
    ctx.lineTo(cursorX, cursorY + 32);
    ctx.stroke();
  }

  // Agent reply with clean wrapping
  ctx.font = '500 18.5px Inter, "Segoe UI", system-ui, -apple-system, sans-serif';
  const replyLines = wrapLines(ctx, example.agentReply, LOGICAL_WIDTH - padX * 2);
  replyLines.slice(0, 2).forEach((line, index) => {
    drawText(ctx, line, padX, 214 + index * 25, {
      size: 18.5,
      weight: 500,
      color: '#244744',
    });
  });

  // Subtle divider above footer controls
  ctx.beginPath();
  ctx.moveTo(padX, 266);
  ctx.lineTo(LOGICAL_WIDTH - padX, 266);
  ctx.strokeStyle = 'rgba(15, 35, 34, 0.08)';
  ctx.lineWidth = 1.2;
  ctx.stroke();

  // Context chips + primary Write your own button
  const chipY = 286;
  const chips = [
    { label: 'Pipeline export', width: 184 },
    { label: 'Onboarding notes', width: 198 },
  ];
  let chipX = padX;
  for (const chip of chips) {
    fillRound(ctx, chipX, chipY, chip.width, 42, 21, '#ffffff', 'rgba(15, 35, 34, 0.14)', 1.3);
    ctx.beginPath();
    ctx.arc(chipX + 20, chipY + 21, 4, 0, Math.PI * 2);
    ctx.fillStyle = '#14b5a5';
    ctx.fill();
    drawText(ctx, chip.label, chipX + 34, chipY + 26, {
      size: 16,
      weight: 600,
      color: '#1b7068',
    });
    chipX += chip.width + 14;
  }

  const btnW = 196;
  const btnX = LOGICAL_WIDTH - padX - btnW;
  fillRound(ctx, btnX, chipY - 1, btnW, 44, 22, '#14b5a5');
  drawText(ctx, 'Write your own  →', btnX + btnW / 2, chipY + 27, {
    size: 16,
    weight: 700,
    color: '#0b2422',
    align: 'center',
  });

  ctx.restore();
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
  const viewport = useThree((state) => state.viewport);

  const { texture } = useMemo(() => {
    const canvas = document.createElement('canvas');
    canvas.width = 1680;
    canvas.height = 504;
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

  // Fit the 10:3 card comfortably inside the viewport without distortion
  const cardAspect = LOGICAL_WIDTH / LOGICAL_HEIGHT;
  const maxPlaneWidth = viewport.width * 0.99;
  const maxPlaneHeight = viewport.height * 0.98;
  const planeWidth = Math.min(maxPlaneWidth, maxPlaneHeight * cardAspect);
  const planeHeight = planeWidth / cardAspect;

  return (
    <mesh>
      <planeGeometry args={[planeWidth, planeHeight]} />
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
      dpr={tier === 'low' ? 1 : [1, 2]}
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
