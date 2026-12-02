'use client';

import { useState, type ChangeEvent, type FormEvent } from 'react';
import Link from 'next/link';
import {
  ArrowLeft,
  CheckCircle2,
  FileText,
  Info,
  Lock,
  Paperclip,
  Send,
  ShieldAlert,
  Sparkles,
  UserCheck,
  X,
} from 'lucide-react';
import { BrandIcon, BrandLogo } from './BrandLogo';

type Stage = 'entry' | 'auth_gate' | 'workspace';

const PRESET_PROMPTS = [
  'Find me 20 potential clients for my business',
  'Diagnose why trial signups drop off before day 7',
  'Review recurring operational costs and highlight waste',
  'Organise client meeting follow-ups and draft outreach',
];

const SAMPLE_FILES = ['Q3_Pipeline_Export.csv', 'Onboarding_Notes.pdf'];

export function StartWorkspaceClient({ initialPrompt = '' }: { initialPrompt?: string }) {
  const [prompt, setPrompt] = useState(
    initialPrompt.trim() || 'Find me 20 potential clients for my business',
  );
  const [attachments, setAttachments] = useState<string[]>(['Q3_Pipeline_Export.csv']);
  const [stage, setStage] = useState<Stage>('entry');
  const [accountName, setAccountName] = useState('');
  const [accountEmail, setAccountEmail] = useState('');
  const [approvedAction, setApprovedAction] = useState<'pending' | 'approved' | 'held'>('pending');

  function handleFileAttach(event: ChangeEvent<HTMLInputElement>) {
    const files = event.target.files;
    if (!files) return;
    const names = Array.from(files).map((f) => f.name);
    setAttachments((prev) => Array.from(new Set([...prev, ...names])));
    event.target.value = '';
  }

  function addSampleFile(name: string) {
    setAttachments((prev) => (prev.includes(name) ? prev : [...prev, name]));
  }

  function removeAttachment(name: string) {
    setAttachments((prev) => prev.filter((item) => item !== name));
  }

  function submitEntry(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!prompt.trim()) return;
    setStage('auth_gate');
  }

  function completeGuestToAccount(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setStage('workspace');
  }

  return (
    <div className="min-h-screen bg-[#434b4d] text-[#f4fbfa]">
      <header className="border-b border-[#b4ede7]/20 bg-[#353c3e]">
        <div className="shell flex h-[74px] items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <Link href="/" className="inline-flex items-center rounded-xl">
              <BrandLogo surface="dark" width={142} />
            </Link>
            <span className="hidden rounded-full border border-[#14b5a5]/50 bg-[#14b5a5]/15 px-3 py-1 font-mono text-[10px] font-semibold uppercase tracking-[0.15em] text-[#b4ede7] sm:inline-flex">
              Conversational Entry · Prototype
            </span>
          </div>

          <Link
            href="/"
            className="inline-flex items-center gap-2 rounded-full border border-[#b4ede7]/30 bg-white/5 px-4 py-2 text-xs font-semibold text-[#f4fbfa] transition hover:bg-white/10"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            Back to landing
          </Link>
        </div>
      </header>

      <main id="main" className="shell py-10 sm:py-14">
        {/* Prototype Honesty Banner */}
        <div className="mb-8 flex flex-col gap-2 rounded-2xl border border-[#b4ede7]/30 bg-[#353c3e] p-4 text-xs text-[#d6ece9] sm:flex-row sm:items-center sm:justify-between">
          <p className="flex items-start gap-2.5">
            <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#14b5a5]" aria-hidden="true" />
            <span>
              <strong>Prototype conversational interface:</strong> this experience demonstrates the
              GrowthOS entry, guest-to-account restoration and D-001 human approval flow in the
              browser. No live AI model or external integration is connected; nothing entered here is
              stored or transmitted.
            </span>
          </p>
          <span className="shrink-0 font-mono text-[10px] uppercase tracking-[0.16em] text-[#b4ede7]">
            Phase 1 UI Flow
          </span>
        </div>

        {/* Step Indicator */}
        <ol className="mb-8 grid gap-3 sm:grid-cols-3">
          {[
            { id: 'entry', num: '1', label: 'Tell GrowthOS your goal' },
            { id: 'auth_gate', num: '2', label: 'Guest-to-account handoff' },
            { id: 'workspace', num: '3', label: 'Restored workspace & approval' },
          ].map((item) => {
            const active = stage === item.id;
            return (
              <li
                key={item.id}
                className={`flex items-center gap-3 rounded-2xl border px-4 py-3 text-sm font-semibold ${
                  active
                    ? 'border-[#14b5a5] bg-[#14b5a5]/20 text-[#f4fbfa]'
                    : 'border-[#b4ede7]/15 bg-white/5 text-[#b4ede7]/75'
                }`}
              >
                <span className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#14b5a5] text-xs font-bold text-[#0b2422]">
                  {item.num}
                </span>
                <span>{item.label}</span>
              </li>
            );
          })}
        </ol>

        {/* STAGE 1: Conversational Entry */}
        {stage === 'entry' && (
          <div className="mx-auto max-w-3xl rounded-3xl border border-[#b4ede7]/25 bg-[#353c3e] p-6 shadow-soft sm:p-8">
            <div className="flex items-center gap-3">
              <BrandIcon size={34} decorative />
              <div>
                <h1 className="text-2xl font-bold text-[#f4fbfa] sm:text-3xl">
                  What would you like GrowthOS to work on?
                </h1>
                <p className="text-sm text-[#b4ede7]">
                  Describe your business challenge or goal and attach supporting context files.
                </p>
              </div>
            </div>

            <div className="mt-6 flex flex-wrap gap-2">
              {PRESET_PROMPTS.map((preset) => (
                <button
                  key={preset}
                  type="button"
                  onClick={() => setPrompt(preset)}
                  className={`rounded-full border px-3.5 py-1.5 text-xs font-medium transition ${
                    prompt === preset
                      ? 'border-[#14b5a5] bg-[#14b5a5] text-[#0b2422]'
                      : 'border-[#b4ede7]/25 bg-white/5 text-[#dcebe9] hover:bg-white/10'
                  }`}
                >
                  {preset}
                </button>
              ))}
            </div>

            <form onSubmit={submitEntry} className="mt-6 space-y-5">
              <div>
                <label htmlFor="workspace-prompt" className="block text-xs font-semibold uppercase tracking-[0.15em] text-[#b4ede7]">
                  Your request
                </label>
                <textarea
                  id="workspace-prompt"
                  rows={4}
                  required
                  value={prompt}
                  onChange={(e) => setPrompt(e.target.value)}
                  className="mt-2 w-full rounded-2xl border border-[#b4ede7]/30 bg-[#434b4d] p-4 text-base text-[#f4fbfa] placeholder:text-[#b4ede7]/60 focus:border-[#14b5a5] focus:outline-none"
                  placeholder="Describe your challenges, goals or business needs..."
                />
              </div>

              {/* Attachments */}
              <div className="rounded-2xl border border-[#b4ede7]/20 bg-[#434b4d]/60 p-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.14em] text-[#b4ede7]">
                    <Paperclip className="h-3.5 w-3.5 text-[#14b5a5]" aria-hidden="true" />
                    Supporting context files (local preview only)
                  </span>

                  <div className="flex flex-wrap gap-2">
                    {SAMPLE_FILES.map((sample) => (
                      <button
                        key={sample}
                        type="button"
                        onClick={() => addSampleFile(sample)}
                        className="rounded-full border border-[#b4ede7]/25 bg-white/5 px-3 py-1 text-[11px] font-medium text-[#b4ede7] hover:bg-white/10"
                      >
                        + {sample}
                      </button>
                    ))}
                    <label className="cursor-pointer rounded-full border border-[#14b5a5]/60 bg-[#14b5a5]/15 px-3 py-1 text-[11px] font-semibold text-[#b4ede7] hover:bg-[#14b5a5]/25">
                      Attach file
                      <input type="file" multiple onChange={handleFileAttach} className="sr-only" />
                    </label>
                  </div>
                </div>

                {attachments.length > 0 && (
                  <ul className="mt-3 flex flex-wrap gap-2">
                    {attachments.map((file) => (
                      <li
                        key={file}
                        className="inline-flex items-center gap-2 rounded-xl border border-[#14b5a5]/45 bg-[#1b7068]/45 px-3 py-1.5 text-xs font-medium text-[#f4fbfa]"
                      >
                        <FileText className="h-3.5 w-3.5 text-[#b4ede7]" aria-hidden="true" />
                        <span>{file}</span>
                        <button
                          type="button"
                          aria-label={`Remove ${file}`}
                          onClick={() => removeAttachment(file)}
                          className="rounded-full p-0.5 text-[#b4ede7] hover:bg-white/15"
                        >
                          <X className="h-3 w-3" />
                        </button>
                      </li>
                    ))}
                  </ul>
                )}
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3">
                <p className="text-xs text-[#b4ede7]/85">
                  No account required to submit your initial request.
                </p>
                <button type="submit" className="cta-primary">
                  Submit to GrowthOS
                  <Send className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
            </form>
          </div>
        )}

        {/* STAGE 2: Guest-to-Account Welcome */}
        {stage === 'auth_gate' && (
          <div className="mx-auto max-w-3xl space-y-6">
            <div className="rounded-3xl border border-[#14b5a5]/45 bg-[#1b7068]/35 p-6">
              <div className="flex items-start gap-3">
                <Sparkles className="mt-1 h-5 w-5 shrink-0 text-[#b4ede7]" aria-hidden="true" />
                <div>
                  <p className="font-mono text-xs font-bold uppercase tracking-[0.15em] text-[#b4ede7]">
                    GrowthOS AI · Initial Response
                  </p>
                  <p className="mt-2 text-base font-medium text-[#f4fbfa]">
                    I have received your goal and staged {attachments.length} supporting file
                    {attachments.length === 1 ? '' : 's'}. To preserve your business context in a
                    dedicated tenant workspace, sign in or continue with a prototype profile below —
                    your prompt and files will be restored automatically.
                  </p>
                </div>
              </div>
            </div>

            <form
              onSubmit={completeGuestToAccount}
              className="rounded-3xl border border-[#b4ede7]/25 bg-[#353c3e] p-6 shadow-soft sm:p-8"
            >
              <div className="flex items-center gap-2 text-[#b4ede7]">
                <Lock className="h-4 w-4 text-[#14b5a5]" aria-hidden="true" />
                <h1 className="text-xl font-bold text-[#f4fbfa]">
                  Welcome to GrowthOS — Continue to Workspace
                </h1>
              </div>
              <p className="mt-2 text-xs text-[#b4ede7]/85">
                Prototype simulation only: this form does not create a real account or send
                credentials over the network.
              </p>

              <div className="mt-5 grid gap-4 sm:grid-cols-2">
                <div>
                  <label htmlFor="proto-name" className="block text-xs font-semibold text-[#b4ede7]">
                    Your name or organisation (optional)
                  </label>
                  <input
                    id="proto-name"
                    type="text"
                    value={accountName}
                    onChange={(e) => setAccountName(e.target.value)}
                    placeholder="e.g. Northwind Studio"
                    className="mt-1.5 w-full rounded-xl border border-[#b4ede7]/25 bg-[#434b4d] px-3.5 py-2.5 text-sm text-[#f4fbfa] placeholder:text-[#b4ede7]/50 focus:border-[#14b5a5] focus:outline-none"
                  />
                </div>
                <div>
                  <label htmlFor="proto-email" className="block text-xs font-semibold text-[#b4ede7]">
                    Workspace label / email (optional)
                  </label>
                  <input
                    id="proto-email"
                    type="text"
                    value={accountEmail}
                    onChange={(e) => setAccountEmail(e.target.value)}
                    placeholder="founder@example.com"
                    className="mt-1.5 w-full rounded-xl border border-[#b4ede7]/25 bg-[#434b4d] px-3.5 py-2.5 text-sm text-[#f4fbfa] placeholder:text-[#b4ede7]/50 focus:border-[#14b5a5] focus:outline-none"
                  />
                </div>
              </div>

              <div className="mt-5 rounded-2xl border border-[#b4ede7]/15 bg-[#434b4d]/60 p-4 text-xs text-[#dcebe9]">
                <p className="font-semibold text-[#b4ede7]">Staged to restore after sign-in:</p>
                <p className="mt-1 italic">“{prompt}”</p>
                {attachments.length > 0 && (
                  <p className="mt-1 text-[#b4ede7]/85">
                    Attachments: {attachments.join(', ')}
                  </p>
                )}
              </div>

              <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
                <button
                  type="button"
                  onClick={() => setStage('entry')}
                  className="cta-secondary-dark"
                >
                  Edit request
                </button>
                <button type="submit" className="cta-primary">
                  Restore & Enter Workspace
                  <UserCheck className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
            </form>
          </div>
        )}

        {/* STAGE 3: Restored Workspace + Simulated Intelligence & Human Approval Gate */}
        {stage === 'workspace' && (
          <div className="space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-4 rounded-3xl border border-[#14b5a5]/50 bg-[#1b7068]/35 p-6">
              <div>
                <span className="inline-flex items-center gap-2 rounded-full bg-[#14b5a5] px-3 py-1 font-mono text-[10px] font-bold uppercase tracking-[0.15em] text-[#0b2422]">
                  Session Restored · Simulated Workspace
                </span>
                <h1 className="mt-3 text-2xl font-bold text-[#f4fbfa]">
                  {accountName.trim() ? `${accountName.trim()} — Growth Workspace` : 'GrowthOS Workspace Preview'}
                </h1>
                <p className="mt-1 text-sm text-[#dcebe9]">
                  Active prompt: <span className="font-semibold text-[#b4ede7]">“{prompt}”</span>
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  setApprovedAction('pending');
                  setStage('entry');
                }}
                className="cta-secondary-dark"
              >
                New request
              </button>
            </div>

            <div className="grid gap-6 lg:grid-cols-3">
              {/* Restored Context */}
              <section className="rounded-3xl border border-[#b4ede7]/20 bg-[#353c3e] p-6">
                <h2 className="font-mono text-xs font-bold uppercase tracking-[0.16em] text-[#14b5a5]">
                  1. Business Context
                </h2>
                <p className="mt-2 text-base font-bold text-[#f4fbfa]">
                  Restored Request & Files
                </p>
                <p className="mt-2 text-sm leading-relaxed text-[#dcebe9]">
                  Your initial goal and {attachments.length} file
                  {attachments.length === 1 ? '' : 's'} were carried cleanly across the guest
                  handoff.
                </p>
                <ul className="mt-4 space-y-2 text-xs">
                  {(attachments.length > 0 ? attachments : ['Prompt context only']).map((file) => (
                    <li
                      key={file}
                      className="flex items-center gap-2 rounded-xl border border-[#b4ede7]/15 bg-[#434b4d] px-3 py-2 text-[#b4ede7]"
                    >
                      <CheckCircle2 className="h-3.5 w-3.5 text-[#14b5a5]" aria-hidden="true" />
                      {file}
                    </li>
                  ))}
                </ul>
              </section>

              {/* Simulated Growth-Gap Diagnosis */}
              <section className="rounded-3xl border border-[#b4ede7]/20 bg-[#353c3e] p-6">
                <h2 className="font-mono text-xs font-bold uppercase tracking-[0.16em] text-[#14b5a5]">
                  2. Intelligence & Growth Gaps
                </h2>
                <p className="mt-2 text-base font-bold text-[#f4fbfa]">
                  Illustrative Diagnostic Findings
                </p>
                <div className="mt-4 space-y-3 text-xs">
                  <div className="rounded-xl border border-[#f4c15d]/35 bg-[#f4c15d]/10 p-3.5 text-[#f4fbfa]">
                    <p className="font-bold text-[#f4c15d]">Growth Gap Identified (Simulated)</p>
                    <p className="mt-1 leading-relaxed text-[#dcebe9]">
                      Follow-up handoff lacks a scheduled owner after initial inquiry, reducing
                      conversion momentum.
                    </p>
                  </div>
                  <div className="rounded-xl border border-[#14b5a5]/40 bg-[#14b5a5]/15 p-3.5 text-[#f4fbfa]">
                    <p className="font-bold text-[#b4ede7]">Opportunity Prepared (Simulated)</p>
                    <p className="mt-1 leading-relaxed text-[#dcebe9]">
                      Prioritised outreach shortlist and drafted follow-up messages ready for your
                      review.
                    </p>
                  </div>
                </div>
              </section>

              {/* D-001 Human Approval Gate */}
              <section className="rounded-3xl border border-[#14b5a5]/45 bg-[#1b7068]/35 p-6">
                <h2 className="font-mono text-xs font-bold uppercase tracking-[0.16em] text-[#b4ede7]">
                  3. Execution & Human Approval
                </h2>
                <p className="mt-2 text-base font-bold text-[#f4fbfa]">
                  D-001 Consequential Action Gate
                </p>
                <p className="mt-2 text-xs leading-relaxed text-[#dcebe9]">
                  External messages and account updates never run automatically. Choose how to
                  handle the prepared outreach batch:
                </p>

                <div className="mt-4 rounded-2xl border border-[#b4ede7]/25 bg-[#0f2322]/60 p-4 text-xs">
                  <p className="font-semibold text-[#f4fbfa]">
                    Prepared Action: Send drafted outreach messages
                  </p>
                  <p className="mt-1 text-[#b4ede7]/85">
                    Status:{' '}
                    <strong className="text-[#14b5a5]">
                      {approvedAction === 'approved'
                        ? 'Human approval recorded (prototype)'
                        : approvedAction === 'held'
                          ? 'Held for manual revision'
                          : 'Awaiting your decision'}
                    </strong>
                  </p>
                </div>

                <div className="mt-4 flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => setApprovedAction('approved')}
                    className="cta-primary !px-4 !py-2 text-xs"
                  >
                    <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                    Approve action
                  </button>
                  <button
                    type="button"
                    onClick={() => setApprovedAction('held')}
                    className="cta-secondary-dark !px-4 !py-2 text-xs"
                  >
                    <ShieldAlert className="h-3.5 w-3.5" aria-hidden="true" />
                    Hold for edits
                  </button>
                </div>
              </section>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
