import { useMemo } from 'react';
import { Gift, Radio } from 'lucide-react';
import SantaStatsPanel from './SantaStatsPanel';
import SantaCityFeed from './SantaCityFeed';
import { santaMarkerHtml } from '@/lib/santaSprites';
import {
  santaDirectionFromState,
  compassLabel,
  type SantaInfoResponse,
  type SantaLiveState,
  type SantaStreamEntry,
} from '@/types/santa';

interface SantaTrackerPipProps {
  santa: SantaLiveState | null;
  info: SantaInfoResponse | null;
  now: number;
  routeNow?: number;
  stream?: SantaStreamEntry[];
}

/**
 * Compact Santa tracker shown inside the Document Picture-in-Picture window:
 * live 2D directional Santa sprite + status line + the stats panel.
 */
export default function SantaTrackerPip({ santa, info, now, routeNow, stream = [] }: SantaTrackerPipProps) {
  const direction = santa
    ? santaDirectionFromState({
        heading: santa.heading,
        isAtStop: santa.isAtStop,
        legProgress: santa.legProgress,
      })
    : 'front';

  const spriteHtml = useMemo(() => santaMarkerHtml(direction), [direction]);

  const status = santa?.status ?? (info ? 'Preparing for takeoff' : 'Loading Santa Tracker…');

  return (
    <div className="h-full w-full bg-[#0b1a12] text-white flex flex-col overflow-hidden">
      <div className="flex items-center justify-between px-4 py-2 bg-black/40 border-b border-white/10 shrink-0">
        <div className="flex items-center gap-2 min-w-0">
          <Radio className="w-4 h-4 text-green-400 animate-pulse shrink-0" />
          <span className="font-bold text-sm truncate">Santa Tracker · Live</span>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          {santa && (
            <span className="flex items-center gap-1 text-[11px] font-bold text-yellow-300 tabular-nums">
              <Gift className="w-3 h-3" />
              {santa.giftsDelivered.toLocaleString('en-US')}
            </span>
          )}
          <span className="text-[11px] text-white/70 tabular-nums">
            {santa ? `${Math.round(santa.speedKmh).toLocaleString()} km/h` : ''}
          </span>
        </div>
      </div>

      {/* Live 2D Santa stage */}
      <div className="relative flex items-center justify-between px-4 py-3 shrink-0 bg-gradient-to-b from-[#12331f] to-[#0b1a12]">
        <div className="min-w-0">
          <div className="text-xs uppercase tracking-wider text-white/60 font-semibold">Status</div>
          <div className="text-base font-bold truncate">{status}</div>
          {santa && !santa.isAtStop && (
            <div className="text-xs text-yellow-300 mt-1">
              Heading {compassLabel(santa.heading)} · {Math.round(santa.heading)}°
            </div>
          )}
        </div>
        <div
          className="w-16 h-16 shrink-0"
          // hand-authored directional sprite markup
          dangerouslySetInnerHTML={{ __html: spriteHtml }}
        />
      </div>

      <div className="flex-1 min-h-0 overflow-y-auto p-3">
        <div className="space-y-3">
          <SantaCityFeed santa={santa} stream={stream} compact />
          <SantaStatsPanel santa={santa} info={info} now={now} routeNow={routeNow} />
        </div>
        <div className="flex items-center gap-1.5 text-[11px] text-white/60 justify-center mt-2">
          <Gift className="w-3 h-3" /> Powered by the Google Santa API · OpenStreetMap
        </div>
      </div>
    </div>
  );
}
