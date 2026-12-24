import { useState } from 'react';
import { Gift, Copy, Check } from 'lucide-react';
import type { Destination, SantaInfoResponse, SantaLiveState } from '@/types/santa';
import { flagEmoji, flagFromCountryCode, formatCityTime, WORLD_CLOCK_CITIES } from '@/lib/flags';

interface SantaStatsPanelProps {
  santa: SantaLiveState | null;
  info: SantaInfoResponse | null;
  /** Local clock used for countdowns and the world-clock strip. */
  now: number;
  /** Simulated route clock (ms) used when in preview mode. */
  routeNow?: number;
  className?: string;
}

function formatCountdown(totalSeconds: number): string {
  const s = Math.max(0, Math.floor(totalSeconds));
  const days = Math.floor(s / 86_400);
  const h = Math.floor((s % 86_400) / 3600);
  const m = Math.floor((s % 3600) / 60);
  const sec = s % 60;
  const mm = String(m).padStart(2, '0');
  const ss = String(sec).padStart(2, '0');
  if (days > 0) return `${days}d ${String(h).padStart(2, '0')}:${mm}:${ss}`;
  if (h > 0) return `${h}:${mm}:${ss}`;
  return `${m}:${ss}`;
}

function formatGifts(n: number): string {
  return Math.max(0, Math.floor(n || 0)).toLocaleString('en-US');
}

interface StopRowProps {
  city: string;
  region: string;
}

function StopRow({ city, region }: StopRowProps) {
  return (
    <div className="flex items-start gap-2.5 min-w-0">
      <span className="text-lg leading-none mt-0.5 shrink-0" aria-hidden="true">
        {flagEmoji(region)}
      </span>
      <div className="min-w-0">
        <div className="text-white font-bold text-sm leading-tight truncate">{city}</div>
        <div className="text-white/70 text-xs leading-tight truncate">{region}</div>
      </div>
    </div>
  );
}

/**
 * Green "Santa tracker" profile panel: gifts delivered header, departing-in
 * countdown, current stop, next stops list and a world-clock strip.
 */
export default function SantaStatsPanel({ santa, info, now, routeNow, className }: SantaStatsPanelProps) {
  const [copied, setCopied] = useState(false);

  const launched = santa?.launched ?? false;
  const atStop = santa?.isAtStop ?? false;

  const gifts = santa?.giftsDelivered ?? 0;

  // Departing-in / arrival-in countdown.
  let countdownLabel = 'DEPARTING IN';
  let countdownSeconds = 0;
  if (!santa) {
    countdownLabel = 'TAKEOFF IN';
    countdownSeconds = info ? Math.max(0, Math.floor((info.takeoff - (routeNow ?? info.now ?? now)) / 1000)) : 0;
  } else if (!launched) {
    countdownLabel = 'TAKEOFF IN';
    countdownSeconds = santa.departureInSeconds;
  } else if (atStop) {
    countdownLabel = 'DEPARTING IN';
    countdownSeconds = santa.departureInSeconds;
  } else {
    countdownLabel = 'ARRIVING IN';
    countdownSeconds = santa.arrivalInSeconds;
  }

  // Current / next stop.
  let focusLabel = 'CURRENT STOP';
  let focusStop: Destination | null = null;
  if (santa) {
    if (atStop) {
      focusLabel = 'CURRENT STOP';
      focusStop = santa.currentStop ?? santa.nextDestination ?? null;
    } else {
      focusLabel = 'NEXT STOP';
      focusStop = santa.nextDestination ?? santa.currentStop ?? null;
    }
  }

  const nextStops: Destination[] = santa?.nextStops?.length
    ? santa.nextStops
    : santa?.nextDestination
      ? [santa.nextDestination]
      : [];

  const handleCopy = async () => {
    const text = nextStops
      .map((d, i) => `${i + 1}. ${flagEmoji(d.region)} ${d.city}, ${d.region}`)
      .join('\n');
    try {
      await navigator.clipboard.writeText(text || 'No upcoming stops yet');
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      /* clipboard not available */
    }
  };

  return (
    <div
      className={`relative rounded-2xl overflow-hidden shadow-2xl border border-white/15 flex flex-col select-none ${className ?? ''}`}
      style={{ background: '#12892b' }}
    >
      {/* ---- Header: gifts delivered ---- */}
      <div
        className="relative px-5 pt-4 pb-5 overflow-hidden"
        style={{ background: 'linear-gradient(135deg, #23c24b 0%, #16a83b 100%)' }}
      >
        <div className="text-[11px] font-extrabold tracking-[0.12em] text-white/85 uppercase">
          Gifts Delivered
        </div>
        <div className="text-4xl sm:text-5xl font-extrabold text-white leading-none mt-1 tabular-nums tracking-tight">
          {formatGifts(gifts)}
        </div>
        <Gift
          className="absolute -right-2 top-1/2 -translate-y-1/2 w-24 h-24 text-white/20"
          strokeWidth={1.5}
          aria-hidden="true"
        />
        <span className="absolute right-1/3 bottom-2 w-1 h-1 rounded-full bg-white/30" />
        <span className="absolute left-1/2 top-2 w-1 h-1 rounded-full bg-white/25" />
      </div>

      {/* ---- Body: departure + current stop | next stops ---- */}
      <div className="relative grid grid-cols-1 sm:grid-cols-[1.35fr_1fr] gap-4 px-5 py-5">
        {/* decorative dots */}
        <span className="pointer-events-none absolute left-4 bottom-6 w-1 h-1 rounded-full bg-white/25" />
        <span className="pointer-events-none absolute left-1/3 bottom-14 w-1 h-1 rounded-full bg-white/20" />
        <span className="pointer-events-none absolute right-1/3 top-4 w-1.5 h-1.5 rounded-full bg-white/25" />

        <div className="min-w-0">
          <div className="text-[11px] font-bold tracking-[0.1em] text-white/80 uppercase">
            {countdownLabel}
          </div>
          <div className="text-2xl font-extrabold text-white tabular-nums mb-5">
            {formatCountdown(countdownSeconds)}
          </div>

          <div className="text-[11px] font-bold tracking-[0.1em] text-white/80 uppercase">
            {focusLabel}
          </div>
          {focusStop ? (
            <>
              <div className="text-3xl sm:text-4xl font-extrabold text-white leading-tight truncate">
                {focusStop.city}
              </div>
              <div className="flex items-center gap-2 mt-1 text-white/90 text-sm font-semibold">
                <span className="text-xl leading-none" aria-hidden="true">
                  {flagEmoji(focusStop.region)}
                </span>
                <span className="truncate">{focusStop.region}</span>
              </div>
            </>
          ) : (
            <div className="text-white/70 text-sm">Waiting for route data…</div>
          )}

          {!launched && (
            <div className="mt-4 inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wide text-white/90 bg-white/15 rounded-full px-3 py-1">
              <span className="w-1.5 h-1.5 rounded-full bg-yellow-300 animate-pulse" />
              Preparing for takeoff
            </div>
          )}
        </div>

        <div className="min-w-0 sm:border-l sm:border-white/15 sm:pl-4">
          <div className="flex items-center justify-between mb-2">
            <span className="text-[11px] font-bold tracking-[0.1em] text-white/80 uppercase">
              Next Stops
            </span>
            <button
              type="button"
              onClick={handleCopy}
              title="Copy next stops"
              aria-label="Copy next stops"
              className="p-1.5 rounded-md bg-white/15 hover:bg-white/25 text-white transition-colors"
            >
              {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
            </button>
          </div>
          {nextStops.length > 0 ? (
            <div className="space-y-2.5 max-h-56 overflow-y-auto pr-1 santa-next-stops">
              {nextStops.map((d, i) => (
                <StopRow key={`${d.id}-${i}`} city={d.city} region={d.region} />
              ))}
            </div>
          ) : (
            <div className="text-white/60 text-xs">No upcoming stops yet.</div>
          )}
        </div>
      </div>

      {/* ---- Footer: world clocks ---- */}
      <div className="bg-white px-4 py-3 grid grid-cols-2 sm:grid-cols-3 gap-x-4 gap-y-2.5">
        {WORLD_CLOCK_CITIES.map((city) => (
          <div key={city.name} className="flex items-start gap-1.5 min-w-0">
            <span className="text-sm leading-none mt-0.5" aria-hidden="true">
              {flagFromCountryCode(city.country)}
            </span>
            <div className="min-w-0">
              <div className="text-gray-900 font-bold text-[11px] leading-tight truncate">{city.name}</div>
              <div className="text-gray-600 text-[10px] leading-tight tabular-nums truncate">
                {formatCityTime(city.timeZone, now)}
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
