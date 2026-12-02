'use client';

import { useEffect, useMemo, useRef } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import type { QualityTier } from '@/lib/hooks';

interface DotFieldProps {
  count: number;
}

function DotField({ count }: DotFieldProps) {
  const pointsRef = useRef<THREE.Points>(null);

  const { basePositions, phases, speeds } = useMemo(() => {
    const pos = new Float32Array(count * 3);
    const ph = new Float32Array(count);
    const sp = new Float32Array(count);

    for (let i = 0; i < count; i += 1) {
      const seed1 = Math.sin(i * 12.9898) * 43758.5453;
      const seed2 = Math.sin(i * 78.233) * 28461.1234;
      const seed3 = Math.sin(i * 39.425) * 19283.7412;
      const r1 = seed1 - Math.floor(seed1);
      const r2 = seed2 - Math.floor(seed2);
      const r3 = seed3 - Math.floor(seed3);

      pos[i * 3] = (r1 - 0.5) * 26;
      pos[i * 3 + 1] = (r2 - 0.5) * 15;
      pos[i * 3 + 2] = -1.5 - r3 * 8;
      ph[i] = r1 * Math.PI * 2;
      sp[i] = 0.25 + r2 * 0.45;
    }

    return { basePositions: pos, phases: ph, speeds: sp };
  }, [count]);

  const livePositions = useMemo(() => new Float32Array(basePositions), [basePositions]);

  useEffect(() => {
    const geom = pointsRef.current?.geometry;
    return () => {
      geom?.dispose();
    };
  }, []);

  useFrame((state) => {
    const geom = pointsRef.current?.geometry;
    if (!geom) return;
    const attr = geom.getAttribute('position') as THREE.BufferAttribute;
    const arr = attr.array as Float32Array;
    const t = state.clock.getElapsedTime();

    for (let i = 0; i < count; i += 1) {
      const idx = i * 3;
      const phase = phases[i];
      const speed = speeds[i];
      arr[idx] = basePositions[idx] + Math.sin(t * speed + phase) * 0.26;
      arr[idx + 1] = basePositions[idx + 1] + Math.cos(t * speed * 0.85 + phase) * 0.22;
    }
    attr.needsUpdate = true;
  });

  return (
    <points ref={pointsRef} frustumCulled={false}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[livePositions, 3]} />
      </bufferGeometry>
      <pointsMaterial
        size={0.08}
        color="#1b7068"
        transparent
        opacity={0.48}
        sizeAttenuation
        depthWrite={false}
      />
    </points>
  );
}

function DotDriver({ active }: { active: boolean }) {
  const invalidate = useThree((state) => state.invalidate);

  useEffect(() => {
    if (!active) return;
    const timer = window.setInterval(() => invalidate(), 50);
    return () => window.clearInterval(timer);
  }, [active, invalidate]);

  return null;
}

export default function HeroDotsScene({ active, tier }: { active: boolean; tier: QualityTier }) {
  const count = tier === 'low' ? 190 : tier === 'medium' ? 340 : 520;

  return (
    <Canvas
      frameloop={active ? 'demand' : 'never'}
      dpr={tier === 'low' ? 1 : [1, 1.5]}
      camera={{ position: [0, 0, 8.5], fov: 50 }}
      gl={{ antialias: false, alpha: true, powerPreference: 'low-power' }}
      style={{ pointerEvents: 'none', background: 'transparent' }}
      aria-hidden="true"
    >
      <fog attach="fog" args={['#b4ede7', 7, 17]} />
      <DotDriver active={active} />
      <DotField count={count} />
    </Canvas>
  );
}
