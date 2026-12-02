import { APPROVED_BRAND_ASSETS } from '@/lib/tokens';

/**
 * Renders the official approved GrowthOS logo PNG (`brand/png/growthos-logo.png`)
 * without altering its proportions or artwork.
 */
export function BrandLogo({
  surface = 'light',
  className = '',
  width = 168,
}: {
  surface?: 'dark' | 'light';
  className?: string;
  width?: number;
}) {
  const height = Math.round(width / 3);
  const img = (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={APPROVED_BRAND_ASSETS.logo}
      alt="GrowthOS — Intelligence. Insights. Growth."
      width={width}
      height={height}
      decoding="async"
      className="block h-auto w-auto max-w-full object-contain"
      style={{ width, height: 'auto' }}
    />
  );

  if (surface === 'dark') {
    return (
      <span
        className={`inline-flex items-center rounded-xl bg-[#b4ede7] px-3 py-1.5 shadow-sm ${className}`}
      >
        {img}
      </span>
    );
  }

  return <span className={`inline-flex items-center ${className}`}>{img}</span>;
}

/**
 * Renders the official approved GrowthOS icon PNG (`brand/png/growthos-icon.png`)
 * without altering its proportions or artwork.
 */
export function BrandIcon({
  size = 36,
  alt = 'GrowthOS AI icon',
  decorative = false,
  className = '',
}: {
  size?: number;
  alt?: string;
  decorative?: boolean;
  className?: string;
}) {
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={APPROVED_BRAND_ASSETS.icon}
      alt={decorative ? '' : alt}
      aria-hidden={decorative || undefined}
      width={size * 2}
      height={size}
      loading="lazy"
      decoding="async"
      className={`inline-block shrink-0 object-contain ${className}`}
      style={{ height: size, width: 'auto' }}
    />
  );
}
