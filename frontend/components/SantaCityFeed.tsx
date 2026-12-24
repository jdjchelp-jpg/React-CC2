import { useEffect, useMemo, useState } from 'react';
import { Camera } from 'lucide-react';
import { getDestinationPhoto, type SantaLiveState, type SantaStreamEntry } from '@/types/santa';
import { flagEmoji } from '@/lib/flags';

interface SantaCityFeedProps {
  santa: SantaLiveState | null;
  /** Rebased feed entries from the Santa API (image cards, trivia, videos). */
  stream: SantaStreamEntry[];
  className?: string;
  /** Smaller variant for the Picture-in-Picture window. */
  compact?: boolean;
}

interface FeedItem {
  imageUrl: string;
  caption: string;
  kind: 'live' | 'card';
}

function cardCaption(entry: SantaStreamEntry): string {
  if (entry.didyouknow) return entry.didyouknow;
  if (entry.status) return entry.status;
  if (entry.youtubeId) return 'New video from the North Pole';
  return 'Santa Tracker update';
}

/**
 * "Santa Cam" feed: shows the current stop's photo from the Santa API route
 * data, or the live image card from the API stream. Thumbnails let you browse
 * the other image cards the API provides.
 */
export default function SantaCityFeed({ santa, stream, className, compact }: SantaCityFeedProps) {
  // Image cards come from the API stream (all of them are PNGs, not GIFs).
  const cards = useMemo(() => {
    const seen = new Set<string>();
    const items: FeedItem[] = [];
    for (const entry of stream) {
      if (!entry.imageUrl || seen.has(entry.imageUrl)) continue;
      seen.add(entry.imageUrl);
      items.push({ imageUrl: entry.imageUrl, caption: cardCaption(entry), kind: 'card' });
    }
    return items;
  }, [stream]);

  const stop = santa?.isAtStop
    ? santa.currentStop ?? santa.nextDestination
    : santa?.nextDestination ?? santa?.currentStop ?? null;

  // Live photo for the current stop, when the API route provides one.
  const livePhoto = useMemo(() => {
    const url = getDestinationPhoto(stop);
    if (!url) return null;
    return {
      imageUrl: url,
      caption: stop ? `Live from ${stop.city}, ${stop.region}` : 'Live from the North Pole',
      kind: 'live' as const,
    };
  }, [stop]);

  const [selected, setSelected] = useState<number | null>(null);
  // Return to the live view when Santa moves to a new stop.
  useEffect(() => {
    setSelected(null);
  }, [stop?.id]);

  // Recent image cards (newest first) for the thumbnail strip.
  const recent = useMemo(() => {
    const ts = santa?.timestamp ?? 0;
    if (!stream.length || !santa) return cards.slice(-8).reverse();
    const upto = cards.filter((c) => {
      const entry = stream.find((e) => e.imageUrl === c.imageUrl);
      return entry ? entry.timestamp <= ts : true;
    });
    const list = upto.length ? upto : cards;
    const idx = Math.max(0, list.length - 1);
    // Keep the most recent 8 cards, newest first.
    return [...list.slice(Math.max(0, idx - 7), idx + 1)].reverse();
  }, [cards, stream, santa]);

  const active: FeedItem | null =
    selected !== null && recent[selected] ? recent[selected] : livePhoto ?? recent[0] ?? null;

  if (!active) return null;

  const stopFlag = stop ? flagEmoji(stop.region) : '';

  return (
    <div
      className={`rounded-2xl overflow-hidden border border-white/15 bg-black/40 backdrop-blur-md shadow-xl ${className ?? ''}`}
    >
      <div className="flex items-center justify-between px-3 py-2 bg-black/50">
        <div className="flex items-center gap-2 min-w-0">
          <span className="santa-rec-dot w-2 h-2 rounded-full bg-red-500 shrink-0" />
          <Camera className="w-3.5 h-3.5 text-white/80 shrink-0" />
          <span className="text-white font-bold text-xs uppercase tracking-wider">Santa Cam</span>
          {stop && (
            <span className="text-white/70 text-xs truncate">
              · {stopFlag} {stop.city}
            </span>
          )}
        </div>
        <span className="text-[10px] font-bold text-white/80 bg-white/10 rounded px-1.5 py-0.5 uppercase tracking-wide">
          API Feed
        </span>
      </div>

      <div className={`relative w-full overflow-hidden bg-black/60 ${compact ? 'h-24' : 'h-44'}`}>
        <img
          key={active.imageUrl}
          src={active.imageUrl}
          alt={active.caption}
          loading="lazy"
          className="santa-feed-img w-full h-full object-cover"
          onError={(e) => {
            (e.currentTarget as HTMLImageElement).style.display = 'none';
          }}
        />
        {!compact && (
          <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/85 to-transparent px-3 pt-8 pb-2">
            <p className="text-white text-xs font-semibold leading-snug line-clamp-2">{active.caption}</p>
          </div>
        )}
      </div>

      {recent.length > 1 && (
        <div className={`flex gap-1.5 overflow-x-auto px-2 bg-black/50 ${compact ? 'py-1.5' : 'py-2'}`}>
          {livePhoto && (
            <button
              type="button"
              onClick={() => setSelected(null)}
              title="Live photo of the current stop"
              className={`relative shrink-0 overflow-hidden rounded-md border-2 transition-all ${
                compact ? 'w-10 h-8' : 'w-14 h-10'
              } ${selected === null ? 'border-yellow-400' : 'border-white/20 opacity-70 hover:opacity-100'}`}
            >
              <img src={livePhoto.imageUrl} alt="Live" className="w-full h-full object-cover" loading="lazy" />
              <span className="absolute bottom-0 left-0 right-0 text-[7px] font-bold text-center bg-red-600 text-white uppercase">
                LIVE
              </span>
            </button>
          )}
          {recent.map((item, i) => (
            <button
              key={item.imageUrl}
              type="button"
              onClick={() => setSelected(i)}
              title={item.caption}
              className={`shrink-0 overflow-hidden rounded-md border-2 transition-all ${
                compact ? 'w-10 h-8' : 'w-14 h-10'
              } ${selected === i ? 'border-yellow-400' : 'border-white/20 opacity-70 hover:opacity-100'}`}
            >
              <img src={item.imageUrl} alt={item.caption} className="w-full h-full object-cover" loading="lazy" />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
