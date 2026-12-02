import type { Metadata } from 'next';
import { StartWorkspaceClient } from '@/components/StartWorkspaceClient';

export const metadata: Metadata = {
  title: 'Start Growth — GrowthOS AI Conversational Entry',
  description:
    'Enter the GrowthOS AI conversational workspace prototype: describe your goal, attach context and preview governed execution.',
};

export default function StartPage({
  searchParams,
}: {
  searchParams?: { prompt?: string | string[] };
}) {
  const raw = searchParams?.prompt;
  const initialPrompt = Array.isArray(raw) ? raw[0] ?? '' : raw ?? '';

  return <StartWorkspaceClient initialPrompt={initialPrompt} />;
}
