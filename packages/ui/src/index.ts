export const brand = {
  primary: '#14b5a5',
  mist: '#b4ede7',
  deep: '#1b7068',
} as const;

export const PRODUCT_NAME = 'GrowthOS AI';

/** Join class names, dropping falsey values. */
export function cn(...values: Array<string | false | null | undefined>): string {
  return values.filter(Boolean).join(' ');
}

export const STATUS_LABELS = [
  'CONFIRMED',
  'RECOMMENDED',
  'ASSUMPTION',
  'OPEN',
  'REPORTED',
  'FUTURE',
] as const;

export type StatusLabel = (typeof STATUS_LABELS)[number];
