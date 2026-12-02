import Link from 'next/link';
import { BrandLogo } from './BrandLogo';

const FOOTER_GROUPS = [
  {
    title: 'Workspace',
    links: [
      { label: 'Start Growth', href: '/start' },
      { label: '4-Step Journey', href: '/#how-it-works' },
    ],
  },
  {
    title: 'Product',
    links: [
      { label: 'Opportunities', href: '/#how-it-works' },
      { label: 'Audience', href: '/#audience' },
      { label: 'Human Approval', href: '/faq#governance' },
    ],
  },
  {
    title: 'Resources',
    links: [
      { label: 'FAQ', href: '/faq' },
      { label: 'Prototype Scope', href: '/faq#prototype-status' },
    ],
  },
  {
    title: 'Legal',
    links: [
      { label: 'Data & Privacy Notice', href: '/faq#data-safety' },
      { label: 'Prototype Notice', href: '/faq#prototype-terms' },
    ],
  },
];

export function Footer() {
  return (
    <footer className="border-t border-[#0f2322]/15 bg-[#b4ede7] text-[#0f2322]">
      <div className="shell py-12 sm:py-16">
        <div className="flex flex-col justify-between gap-10 lg:flex-row lg:items-start">
          <div>
            <Link href="/" className="inline-flex items-center rounded-xl">
              <BrandLogo surface="light" width={172} />
            </Link>
            <p className="mt-4 max-w-xs text-xs leading-relaxed text-[#244744]">
              Phase 1 foundation prototype. Product demonstrations on this site are illustrative
              front-end previews.
            </p>
          </div>

          <nav aria-label="Footer" className="grid grid-cols-2 gap-8 sm:grid-cols-4 sm:gap-10">
            {FOOTER_GROUPS.map((group) => (
              <div key={group.title}>
                <h2 className="text-xs font-bold uppercase tracking-[0.12em] text-[#1b7068]">
                  {group.title}
                </h2>
                <ul className="mt-3 space-y-2.5">
                  {group.links.map((link) => (
                    <li key={link.label}>
                      <Link
                        href={link.href}
                        className="text-sm font-medium text-[#1b3d3a] transition hover:text-[#0f2322] hover:underline"
                      >
                        {link.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </nav>
        </div>

        <div className="mt-12 flex flex-col gap-2 border-t border-[#0f2322]/15 pt-6 text-xs text-[#244744] sm:flex-row sm:items-center sm:justify-between">
          <p>© 2026 GrowthOS. All rights reserved.</p>
          <p>Phase 1 foundation prototype · no unapproved claims or external tracking.</p>
        </div>
      </div>
    </footer>
  );
}
