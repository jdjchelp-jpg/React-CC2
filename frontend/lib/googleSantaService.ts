// Google Santa Tracker API integration.
//
// Ported from the reference "north-pole-command-center" project's
// googleSantaService.ts: fetches the public santa-api.appspot.com info
// endpoint plus the full route JSON, rebases the historic route onto the
// current Christmas Eve, and continuously interpolates Santa's real position,
// heading, speed and gift count between stops so the 2D map and 3D globe can
// animate him along the route.

import { useEffect, useRef, useState } from 'react';
import type {
  Destination,
  SantaCoordinate,
  SantaInfoResponse,
  SantaLiveState,
  SantaStreamEntry,
} from '@/types/santa';
import { parseSantaLocation } from '@/types/santa';

const INFO_URL =
  'https://santa-api.appspot.com/info?client=web&language=en&fingerprint=&routeOffset=0&streamOffset=0';

// Live route for the current year. Google's tracker website reads this URL
// from its Firebase remote config ("routeUrl"); the route link returned by
// /info still points at an old year's route, so that is only a fallback.
const ROUTE_LIVE_URL =
  'https://firebasestorage.googleapis.com/v0/b/santa-api.appspot.com/o/route-2026-v2%2Fsanta_en.json?alt=media';

// Historic route JSON (the API's /info points at this bucket anyway).
const ROUTE_URL_FALLBACK =
  'https://firebasestorage.googleapis.com/v0/b/santa-api.appspot.com/o/route%2Fsanta.json?alt=media&token=x';

// Full bundled route data: same destinations plus the "stream" feed of
// image cards / trivia / videos shown in the Santa feed.
const STREAM_URL = 'https://storage.googleapis.com/santa/route-v1/santa_en.json';

const EARTH_RADIUS_KM = 6371;

// Google's tracker delivers 30% of a stop's presents while flying there and
// 70% while stopped at the city (see google/santa-tracker-web maputils.js).
const PRESENTS_TRANSIT = 0.3;
const PRESENTS_IN_CITY = 0.7;

const toRad = (deg: number) => (deg * Math.PI) / 180;

/** Great-circle distance between two coordinates in km. */
export function distanceKm(a: SantaCoordinate, b: SantaCoordinate): number {
  const dLat = toRad(b.lat - a.lat);
  const dLng = toRad(b.lng - a.lng);
  const h =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(a.lat)) * Math.cos(toRad(b.lat)) * Math.sin(dLng / 2) ** 2;
  return 2 * EARTH_RADIUS_KM * Math.atan2(Math.sqrt(h), Math.sqrt(1 - h));
}

/** Initial compass bearing (degrees, 0 = north) from a to b. */
export function bearingDeg(a: SantaCoordinate, b: SantaCoordinate): number {
  const lat1 = toRad(a.lat);
  const lat2 = toRad(b.lat);
  const dLng = toRad(b.lng - a.lng);
  const y = Math.sin(dLng) * Math.cos(lat2);
  const x =
    Math.cos(lat1) * Math.sin(lat2) -
    Math.sin(lat1) * Math.cos(lat2) * Math.cos(dLng);
  return ((Math.atan2(y, x) * 180) / Math.PI + 360) % 360;
}

const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

const toCity = (d: Destination) => d;

/* ------------------------------------------------------------------ */
/* Fetching                                                            */
/* ------------------------------------------------------------------ */

export async function fetchSantaInfo(): Promise<SantaInfoResponse> {
  const res = await fetch(INFO_URL);
  if (!res.ok) throw new Error(`Santa info request failed: ${res.status}`);
  return (await res.json()) as SantaInfoResponse;
}

export async function fetchSantaRoute(info?: SantaInfoResponse): Promise<Destination[]> {
  const fromArray = Array.isArray(info?.route) ? info.route[0] : undefined;
  const fromObject =
    info?.route && !Array.isArray(info.route) ? info.route.destinations : undefined;
  const urls = [ROUTE_LIVE_URL, fromArray, fromObject, ROUTE_URL_FALLBACK].filter(
    (u): u is string => typeof u === 'string' && u.length > 0
  );
  let lastErr: unknown = null;
  for (const url of urls) {
    try {
      const res = await fetch(url);
      if (!res.ok) throw new Error(`Santa route request failed: ${res.status}`);
      const data = await res.json();
      const dests = Array.isArray(data?.destinations) ? (data.destinations as Destination[]) : [];
      if (dests.length) return dests;
    } catch (err) {
      lastErr = err;
    }
  }
  throw lastErr instanceof Error ? lastErr : new Error('Santa route request failed');
}

/** Santa feed entries (image cards, status lines, trivia, videos). */
export async function fetchSantaStream(): Promise<SantaStreamEntry[]> {
  try {
    const res = await fetch(STREAM_URL);
    if (!res.ok) return [];
    const data = await res.json();
    const entries = [
      ...(Array.isArray(data?.stream) ? data.stream : []),
      ...(Array.isArray(data?.notificationStream) ? data.notificationStream : []),
    ] as SantaStreamEntry[];
    return entries
      .filter((e) => e && typeof e.timestamp === 'number')
      .sort((a, b) => a.timestamp - b.timestamp);
  } catch {
    return [];
  }
}

/** Shift the historical feed timestamps onto the current Christmas Eve. */
export function rebaseStream(stream: SantaStreamEntry[], offset: number): SantaStreamEntry[] {
  return stream.map((entry) => ({ ...entry, timestamp: entry.timestamp + offset }));
}

/** Latest feed entry at or before `now`. */
export function currentStreamEntry(stream: SantaStreamEntry[], now: number): SantaStreamEntry | null {
  let current: SantaStreamEntry | null = null;
  for (const entry of stream) {
    if (entry.timestamp <= now) current = entry;
    else break;
  }
  return current ?? stream[0] ?? null;
}

/* ------------------------------------------------------------------ */
/* Route rebasing                                                      */
/* ------------------------------------------------------------------ */

/** Shift the historic route so its takeoff lines up with the real one. */
export function rebaseRoute(destinations: Destination[], takeoff: number): Destination[] {
  if (!destinations.length) return [];
  const offset = takeoff - destinations[0].arrival;
  return destinations.map((d) => ({
    ...d,
    arrival: d.arrival + offset,
    departure: d.departure + offset,
  }));
}

/* ------------------------------------------------------------------ */
/* Live state computation                                              */
/* ------------------------------------------------------------------ */

/**
 * Where is Santa between `now` (already rebased into route time) inside the
 * rebased destinations? Returns an interpolated live snapshot.
 */
export function computeRouteState(destinations: Destination[], now: number): SantaLiveState | null {
  if (!destinations.length) return null;

  const first = destinations[0];
  const last = destinations[destinations.length - 1];

  const empty = (
    location: SantaCoordinate,
    status: string,
    atStop: boolean,
    launched = false
  ): SantaLiveState => ({
    currentLocation: { ...location },
    heading: 0,
    speedKmh: 0,
    giftsDelivered: Math.floor(last.presentsDelivered ?? 0),
    isAtStop: atStop,
    legProgress: 0,
    launched,
    arrivalInSeconds: 0,
    departureInSeconds: 0,
    status,
    currentStop: atStop ? toCity(first) : null,
    previousStop: null,
    nextDestination: toCity(first),
    nextStops: destinations.slice(1, 11).map(toCity),
    timestamp: now,
  });

  // Haven't taken off yet: Santa waits at the North Pole (route start).
  if (now < first.arrival) {
    return {
      ...empty(first.location, 'Preparing for takeoff', true),
      giftsDelivered: 0,
      departureInSeconds: Math.max(0, Math.floor((first.arrival - now) / 1000)),
      status: `Preparing for takeoff in ${first.city}`,
    };
  }

  // Journey over: back at the last stop.
  if (now > last.departure) {
    return empty(last.location, `Finished the journey in ${last.city}`, true, true);
  }

  // Find the current leg.
  let legIndex = -1;
  let atStop = false;
  for (let i = 0; i < destinations.length; i++) {
    const d = destinations[i];
    if (now >= d.arrival && now <= d.departure) {
      legIndex = i;
      atStop = true;
      break;
    }
    const next = destinations[i + 1];
    if (next && now > d.departure && now < next.arrival) {
      legIndex = i;
      atStop = false;
      break;
    }
  }

  if (legIndex === -1) return empty(first.location, 'In flight', false);

  const current = destinations[legIndex];
  const previous = legIndex > 0 ? destinations[legIndex - 1] : null;

  if (atStop) {
    const next = destinations[Math.min(legIndex + 1, destinations.length - 1)];
    const stopDuration = current.departure - current.arrival;
    const elapsed = now - current.arrival;
    const stopRatio = stopDuration > 0 ? Math.min(1, Math.max(0, elapsed / stopDuration)) : 1;

    // Same two-phase delivery curve as Google's tracker: 30% of a stop's
    // presents arrive during the flight to it (PRESENTS_TRANSIT) and 70% are
    // delivered while Santa is at the city (PRESENTS_IN_CITY). This keeps the
    // count smooth and equal to the official Gifts Delivered number.
    const prevGifts = previous?.presentsDelivered ?? 0;
    const ratio = PRESENTS_TRANSIT + stopRatio * PRESENTS_IN_CITY;
    const gifts = Math.round(
      lerp(prevGifts, current.presentsDelivered ?? prevGifts, ratio)
    );

    return {
      currentLocation: { ...current.location },
      heading: 0,
      speedKmh: 0,
      giftsDelivered: gifts,
      isAtStop: true,
      legProgress: 0,
      launched: true,
      arrivalInSeconds: 0,
      departureInSeconds: Math.max(0, Math.floor((current.departure - now) / 1000)),
      status: `Delivering presents in ${current.city}`,
      currentStop: toCity(current),
      previousStop: previous ? toCity(previous) : null,
      nextDestination: toCity(next),
      nextStops: destinations.slice(legIndex + 1, legIndex + 11).map(toCity),
      timestamp: now,
    };
  }

  // In flight toward the next stop.
  const next = destinations[legIndex + 1];
  const duration = next.arrival - current.departure;
  const elapsed = now - current.departure;
  const fraction = duration > 0 ? Math.min(1, Math.max(0, elapsed / duration)) : 1;

  const currentLocation: SantaCoordinate = {
    lat: lerp(current.location.lat, next.location.lat, fraction),
    lng: lerp(current.location.lng, next.location.lng, fraction),
  };

  const legDistance = distanceKm(current.location, next.location);
  const speedKmh = duration > 0 ? legDistance / (duration / 3_600_000) : 0;

  const gifts = Math.round(
    lerp(current.presentsDelivered ?? 0, next.presentsDelivered ?? 0, fraction * PRESENTS_TRANSIT)
  );

  return {
    currentLocation,
    heading: bearingDeg(current.location, next.location),
    speedKmh,
    giftsDelivered: gifts,
    isAtStop: false,
    legProgress: fraction,
    launched: true,
    arrivalInSeconds: Math.max(0, Math.floor((next.arrival - now) / 1000)),
    departureInSeconds: 0,
    status: `Flying to ${next.city}`,
    currentStop: toCity(current),
    previousStop: previous ? toCity(previous) : null,
    nextDestination: toCity(next),
    nextStops: destinations.slice(legIndex + 1, legIndex + 11).map(toCity),
    timestamp: now,
  };
}

/* ------------------------------------------------------------------ */
/* React hook                                                          */
/* ------------------------------------------------------------------ */

export interface UseSantaTrackingResult {
  /** Raw /info payload (takeoff time etc). */
  info: SantaInfoResponse | null;
  /** Full rebased route (rebased onto the real takeoff time). */
  route: Destination[];
  /** Live interpolated Santa snapshot, recomputed every second. */
  santa: SantaLiveState | null;
  loading: boolean;
  error: string | null;
  /** Secret "333" preview mode: simulate flight even off-season. */
  preview: boolean;
  /** Santa feed entries (image cards, trivia, videos) rebased to the current year. */
  stream: SantaStreamEntry[];
  /** Feed entry that is live right now. */
  streamEvent: SantaStreamEntry | null;
}

/**
 * Tracks Santa via the Google Santa API. When `preview` is true (secret code
 * mode) the route is simulated by looping over it, so the tracker can be
 * exercised at any time of the year.
 */
export function useSantaTracking(preview = false): UseSantaTrackingResult {
  const [info, setInfo] = useState<SantaInfoResponse | null>(null);
  const [route, setRoute] = useState<Destination[]>([]);
  const [santa, setSanta] = useState<SantaLiveState | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [stream, setStream] = useState<SantaStreamEntry[]>([]);
  const [streamEvent, setStreamEvent] = useState<SantaStreamEntry | null>(null);

  const infoRef = useRef<{ data: SantaInfoResponse; fetchedAt: number } | null>(null);
  const routeRef = useRef<Destination[]>([]);
  const streamRef = useRef<SantaStreamEntry[]>([]);

  useEffect(() => {
    let alive = true;

    const load = async () => {
      try {
        const requestedAt = Date.now();
        const data = await fetchSantaInfo();
        const receivedAt = Date.now();
        if (!alive) return;
        // The API's `now` was made when the server handled the request, about
        // halfway through the round trip. Anchor it there so the local clock
        // does not lag behind Google's countdown by the route download time.
        const infoAnchoredAt = Math.round((requestedAt + receivedAt) / 2);
        const dests = await fetchSantaRoute(data).catch(() => {
          // Route fetch is non-fatal — we still show the info panel.
          console.warn('[SantaTracker] Route fetch failed, continuing without route.');
          return [] as Destination[];
        });
        if (!alive) return;

        infoRef.current = { data, fetchedAt: infoAnchoredAt };
        routeRef.current = dests.length ? rebaseRoute(dests, data.takeoff) : [];

        setInfo(data);
        setRoute(routeRef.current);
        setError(null);
        setLoading(false);

        // Santa feed (image cards / trivia / videos) — non-fatal if missing.
        if (!streamRef.current.length) {
          const rawStream = await fetchSantaStream();
          if (!alive) return;
          const offset = dests.length ? data.takeoff - dests[0].arrival : 0;
          streamRef.current = offset ? rebaseStream(rawStream, offset) : rawStream;
          setStream(streamRef.current);
        }
      } catch (err) {
        console.error('[SantaTracker] Failed to reach the Google Santa API:', err);
        if (!alive) return;
        setError('Could not reach the Google Santa Tracker API.');
        setLoading(false);
      }
    };

    load();
    const refresh = setInterval(load, 60_000);
    return () => {
      alive = false;
      clearInterval(refresh);
    };
  }, []);

  useEffect(() => {
    const tick = () => {
      const cached = infoRef.current;
      if (!cached) return;

      // Advance the API's clock locally so we tick smoothly between refreshes.
      const now = cached.data.now + (Date.now() - cached.fetchedAt);
      let state: SantaLiveState | null = null;

      if (preview && routeRef.current.length > 1) {
        // Preview mode: a fast demo loop that visits every leg in sequence
        // (6s of flying each), exercising takeoff, cruise and landing.
        const dests = routeRef.current;
        const flyingLegs = Math.max(1, dests.length - 1);
        // Debug freeze: ?santafreeze=<legIndex>-<fraction> pins one pose.
        const fm = typeof window !== 'undefined' && window.location.search.match(/santafreeze=(\d+)-([\d.]+)/);
        const slot = fm ? Math.min(+fm[1], flyingLegs - 1) : Math.floor(Date.now() / 6000) % flyingLegs;
        const t = fm ? Math.min(0.99, +fm[2]) : (Date.now() % 6000) / 6000;
        const from = dests[slot];
        const to = dests[slot + 1];
        const routeNow = from.departure + t * (to.arrival - from.departure);
        state = computeRouteState(dests, routeNow);
        if (state) state.timestamp = now;
      } else if (routeRef.current.length > 1) {
        state = computeRouteState(routeRef.current, now);
      }

      setStreamEvent(streamRef.current.length ? currentStreamEntry(streamRef.current, now) : null);

      if (!state && routeRef.current.length <= 1) {
        // No route (off-season): show Santa waiting at the North Pole.
        const northPole: SantaCoordinate = parseSantaLocation(cached.data.location, {
          lat: 66.55,
          lng: 25.84,
        });
        state = {
          currentLocation: northPole,
          heading: 0,
          speedKmh: 0,
          giftsDelivered: 0,
          isAtStop: true,
          legProgress: 0,
          launched: now >= cached.data.takeoff,
          arrivalInSeconds: 0,
          departureInSeconds: Math.max(0, Math.floor((cached.data.takeoff - now) / 1000)),
          status: now >= cached.data.takeoff ? 'In flight — route data unavailable' : 'Preparing for takeoff',
          currentStop: null,
          previousStop: null,
          nextDestination: null,
          nextStops: [],
          timestamp: now,
        };
      }

      setSanta(state);
    };

    tick();
    const interval = setInterval(tick, 1000);
    return () => clearInterval(interval);
  }, [preview]);

  return { info, route, santa, loading, error, preview, stream, streamEvent };
}
