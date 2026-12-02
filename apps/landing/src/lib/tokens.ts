/**
 * Central GrowthOS landing design tokens — exact colours from the design brief.
 * Never introduce unapproved brand colours.
 */
export const GROWTHOS_COLORS = {
  heroBg: '#b4ede7',
  pageBg: '#b4ede7',
  heroDots: '#1b7068',
  ctaPrimary: '#14b5a5',
  fanPanels: ['#14b5a5', '#b4ede7', '#1b7068', '#8cb8bf'] as const,
  howItWorksBoxes: {
    how: '#14b5a5',
    it: '#b4ede7',
    works: '#1b7068',
  } as const,
  howItWorksCards: ['#14b5a5', '#b4ede7', '#1b7068', '#8cb8bf'] as const,
  audiencePanels: {
    individuals: '#14b5a5',
    businesses: '#b4ede7',
    developers: '#1b7068',
  } as const,
  inkDark: '#0f2322',
  inkMuted: '#244744',
  inkLight: '#f4fbfa',
} as const;

export const APPROVED_BRAND_ASSETS = {
  logo: '/brand/growthos-logo.png',
  icon: '/brand/growthos-icon.png',
} as const;
