// Shared types for the Google Santa Tracker integration.

export interface SantaCoordinate {
  lat: number;
  lng: number;
}

/** One stop on Santa's route as returned by the Google Santa API. */
/** Photo attached to a destination by the Santa API. */
export interface SantaPhoto {
  url: string;
  attributionHtml?: string;
  lg?: boolean;
}

/** One entry in the Santa API "stream" feed (status, trivia, image card, video). */
export interface SantaStreamEntry {
  timestamp: number;
  status?: string;
  didyouknow?: string;
  imageUrl?: string;
  youtubeId?: string;
  game?: string;
}

export interface Destination {
  id: string;
  arrival: number;
  departure: number;
  city: string;
  region: string;
  location: SantaCoordinate;
  population?: number;
  presentsDelivered?: number;
  details?: {
    /** UTC offset in SECONDS at the stop's route time. */
    timezone?: number;
    photos?: SantaPhoto[];
    [key: string]: unknown;
  };
}

/** First photo URL from a destination's API details, if any. */
export function getDestinationPhoto(dest?: Destination | null): string | null {
  const photos = dest?.details?.photos;
  if (!Array.isArray(photos) || photos.length === 0) return null;
  const first = photos.find((p) => p && typeof p === 'object' && typeof (p as SantaPhoto).url === 'string') as
    | SantaPhoto
    | undefined;
  return first?.url ?? null;
}

/** Raw response from santa-api.appspot.com/info */
export interface SantaInfoResponse {
  status?: string;
  v?: string;
  now: number;
  takeoff: number;
  duration?: number;
  /** Live API sends "lat,lng" as a string; older payloads used an object. */
  location?: SantaCoordinate | string;
  /** Live API sends an array of route URLs; older payloads used an object. */
  route?: string[] | { destinations?: string; [key: string]: unknown };
}

/** Parse the API's "lat,lng" location string (or object) into a coordinate. */
export function parseSantaLocation(
  location: SantaCoordinate | string | undefined,
  fallback: SantaCoordinate = { lat: 66.55, lng: 25.84 }
): SantaCoordinate {
  if (!location) return fallback;
  if (typeof location === 'string') {
    const [lat, lng] = location.split(',').map((v) => parseFloat(v.trim()));
    if (Number.isFinite(lat) && Number.isFinite(lng)) return { lat, lng };
    return fallback;
  }
  if (Number.isFinite(location.lat) && Number.isFinite(location.lng)) {
    return { lat: location.lat, lng: location.lng };
  }
  return fallback;
}

/**
 * All six authentically-drawn Santa orientations.
 * Each direction is its own piece of art (front view, back view, left profile,
 * right profile, climbing view, descending view) — never a mirrored/rotated copy.
 */
export type SantaDirection = 'front' | 'back' | 'left' | 'right' | 'up' | 'down';

/** Fully interpolated live snapshot of Santa's journey. */
export interface SantaLiveState {
  /** Interpolated position between stops (or at the current stop). */
  currentLocation: SantaCoordinate;
  /** Compass bearing in degrees (0 = north, 90 = east). */
  heading: number;
  speedKmh: number;
  giftsDelivered: number;
  /** Santa is currently parked at a stop delivering presents. */
  isAtStop: boolean;
  /** 0..1 progress through the current flight leg (for climb/descent phases). */
  legProgress: number;
  /** Santa has taken off (based on the API's takeoff time). */
  launched: boolean;
  arrivalInSeconds: number;
  departureInSeconds: number;
  status: string;
  currentStop: Destination | null;
  previousStop: Destination | null;
  nextDestination: Destination | null;
  nextStops: Destination[];
  timestamp: number;
}

/** Compute which hand-drawn sprite to show, driven by actual motion. */
export function santaDirectionFromState(s: {
  heading: number;
  isAtStop: boolean;
  legProgress: number;
}): SantaDirection {
  if (s.isAtStop) return 'front';
  const p = s.legProgress;
  // Vertical phases of each leg: takeoff climb and landing descent.
  if (p < 0.1) return 'up';
  if (p > 0.9) return 'down';
  // Cruising flight: sprite follows the compass bearing. Flying north shows
  // his back (heading away), flying south shows his front (facing the camera).
  const h = ((s.heading % 360) + 360) % 360;
  if (h < 45 || h >= 315) return 'back';
  if (h < 135) return 'right';
  if (h < 225) return 'front';
  return 'left';
}

/** Human-readable compass label for a bearing. */
export function compassLabel(heading: number): string {
  const names = ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'];
  const h = ((heading % 360) + 360) % 360;
  return names[Math.round(h / 45) % 8];
}
