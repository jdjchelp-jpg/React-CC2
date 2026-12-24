import { Globe } from 'lucide-react';
import { regionToCountryCode } from '@/lib/flags';

interface FlagProps {
  /** ISO 3166-1 alpha-2 country code, e.g. "US". */
  code?: string | null;
  /** Rendered width in pixels (height follows the 4:3 flag ratio). */
  width?: number;
  className?: string;
  /** Show a globe icon when no flag code is known. Default true. */
  fallback?: boolean;
}

const FLAG_WIDTHS = [20, 40, 80, 160, 320] as const;

/**
 * Country flag image from flagcdn.com. Emoji flags do not render on Windows,
 * so the flags are loaded as SVG/PNG images instead.
 */
export function Flag({ code, width = 20, className, fallback = true }: FlagProps) {
  const cc = (code ?? '').toUpperCase();
  if (!/^[A-Z]{2}$/.test(cc)) {
    if (!fallback) return null;
    return (
      <Globe
        className={`shrink-0 text-white/70 ${className ?? ''}`}
        style={{ width, height: Math.round((width * 3) / 4) }}
        aria-hidden="true"
      />
    );
  }
  const lower = cc.toLowerCase();
  const srcSet = FLAG_WIDTHS.filter((w) => w >= width)
    .map((w) => `https://flagcdn.com/w${w}/${lower}.png ${w}w`)
    .join(', ');
  return (
    <img
      src={`https://flagcdn.com/w${width}/${lower}.png`}
      srcSet={srcSet}
      sizes={`${width}px`}
      width={width}
      height={Math.round((width * 3) / 4)}
      alt=""
      aria-hidden="true"
      loading="lazy"
      className={`shrink-0 object-cover rounded-[2px] shadow-sm ring-1 ring-black/20 ${className ?? ''}`}
    />
  );
}

/** Flag for a Google Santa route region name ("Texas, United States" → US flag). */
export function RegionFlag({
  region,
  width = 20,
  className,
  fallback = true,
}: {
  region?: string | null;
  width?: number;
  className?: string;
  fallback?: boolean;
}) {
  return <Flag code={regionToCountryCode(region)} width={width} className={className} fallback={fallback} />;
}

export default Flag;
