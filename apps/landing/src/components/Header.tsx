'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { Menu, X } from 'lucide-react';
import { BrandLogo } from './BrandLogo';

const navLinks = [
  { href: '#how-it-works', label: 'How it works' },
  { href: '#audience', label: 'Audience' },
  { href: '#faq', label: 'FAQ' },
];

export function Header() {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 16);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open]);

  return (
    <header
      className={`fixed inset-x-0 top-0 z-50 transition-colors duration-300 ${
        scrolled
          ? 'border-b border-[#0f2322]/10 bg-[#b4ede7]/95 backdrop-blur-md'
          : 'bg-[#b4ede7]'
      }`}
    >
      <div className="shell flex h-[72px] items-center justify-between gap-6">
        <Link href="/" className="inline-flex shrink-0 items-center rounded-xl">
          <BrandLogo surface="light" width={144} />
        </Link>

        <nav aria-label="Primary" className="hidden items-center gap-7 md:flex">
          {navLinks.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className="whitespace-nowrap text-[14px] font-medium text-[#0f2322]/85 transition hover:text-[#1b7068]"
            >
              {link.label}
            </a>
          ))}
        </nav>

        <div className="flex items-center gap-3">
          <Link
            href="/start"
            className="hidden min-h-11 items-center justify-center rounded-full bg-[#14b5a5] px-5 py-2 text-[13.5px] font-semibold text-[#0b2422] transition hover:bg-[#19cab8] sm:inline-flex"
          >
            Start Growth
          </Link>

          <button
            type="button"
            onClick={() => setOpen((prev) => !prev)}
            aria-expanded={open}
            aria-controls="mobile-navigation"
            aria-label={open ? 'Close navigation menu' : 'Open navigation menu'}
            className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-[#0f2322]/20 text-[#0f2322] transition hover:bg-white/40 md:hidden"
          >
            {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {open && (
        <nav
          id="mobile-navigation"
          aria-label="Mobile"
          className="border-t border-[#0f2322]/10 bg-[#b4ede7] px-5 pb-5 pt-3 shadow-lg md:hidden"
        >
          <div className="flex flex-col gap-1">
            {navLinks.map((link) => (
              <a
                key={link.href}
                href={link.href}
                onClick={() => setOpen(false)}
                className="rounded-xl px-3 py-3 text-sm font-medium text-[#0f2322] transition hover:bg-white/50"
              >
                {link.label}
              </a>
            ))}
            <Link
              href="/start"
              onClick={() => setOpen(false)}
              className="mt-2 inline-flex w-full items-center justify-center rounded-full bg-[#14b5a5] px-5 py-2.5 text-sm font-semibold text-[#0b2422]"
            >
              Start Growth
            </Link>
          </div>
        </nav>
      )}
    </header>
  );
}
