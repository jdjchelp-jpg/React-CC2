import { useState, useEffect, useRef } from 'react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Plane, Globe2, MapPin, Clock, Gauge, Compass, PictureInPicture2, Gift } from 'lucide-react';
import SantaTracker3D from './SantaTracker3D';
import SantaStatsPanel from './SantaStatsPanel';
import SantaCityFeed from './SantaCityFeed';
import SantaTrackerPip from './SantaTrackerPip';
import { useSantaTracking } from '@/lib/googleSantaService';
import { useDocumentPip, PipPortal } from '@/lib/pip';
import { santaMarkerHtml } from '@/lib/santaSprites';
import {
  santaDirectionFromState,
  compassLabel,
  type Destination,
} from '@/types/santa';

export default function TrackSanta() {
  const [view3D, setView3D] = useState(false);
  const [previewMode, setPreviewMode] = useState(false);
  const [secretCode, setSecretCode] = useState('');
  const [now, setNow] = useState(Date.now());
  const mapRef = useRef<HTMLDivElement>(null);
  const mapInstance = useRef<any>(null);
  const santaMarker = useRef<any>(null);
  const routeLine = useRef<any>(null);
  const lastDirection = useRef<string | null>(null);

  const { info, route, santa, loading, error, stream } = useSantaTracking(previewMode);
  const pip = useDocumentPip({ width: 430, height: 700 });

  // Secret code "333" enables preview mode; Escape clears it again.
  useEffect(() => {
    if (localStorage.getItem('santaTrackerSecretCode') === '333') {
      setPreviewMode(true);
    }
  }, []);

  // Local clock for countdowns and the world-clock strip.
  useEffect(() => {
    const interval = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(interval);
  }, []);

  /* ---------------------------------------------------------------- */
  /* 2D Leaflet map (OpenStreetMap tiles)                              */
  /* ---------------------------------------------------------------- */
  const shouldInitMap = !view3D && !!santa && !!info;
  useEffect(() => {
    if (!shouldInitMap) return;
    let cancelled = false;

    const init = async () => {
      try {
        // Leaflet needs its stylesheet for tile layout.
        await import('leaflet/dist/leaflet.css');
        const leafletModule = await import('leaflet' as any);
        const L = leafletModule.default;
        if (cancelled || !mapRef.current || mapInstance.current) return;

        const start = santa?.currentLocation ?? route[0]?.location ?? { lat: 66.55, lng: 25.84 };

        const map = L.map(mapRef.current, { zoomControl: true }).setView([start.lat, start.lng], 3);
        L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
          attribution: '© OpenStreetMap contributors',
          maxZoom: 18,
        }).addTo(map);

        mapInstance.current = map;
        updateMap();
      } catch (err) {
        console.error('Failed to load Leaflet:', err);
      }
    };
    init();

    return () => {
      cancelled = true;
      if (mapInstance.current) {
        mapInstance.current.remove();
        mapInstance.current = null;
        santaMarker.current = null;
        routeLine.current = null;
      }
    };
  }, [shouldInitMap]);

  const updateMap = async () => {
    if (!mapInstance.current || !santa) return;
    const L = (await import('leaflet' as any)).default;
    const map = mapInstance.current;
    const { lat, lng } = santa.currentLocation;
    const direction = santaDirectionFromState(santa);

    // Swap to the hand-drawn sprite that faces the travel direction.
    if (!santaMarker.current) {
      santaMarker.current = L.marker([lat, lng], {
        icon: L.divIcon({
          className: 'santa-sleigh-marker-div',
          html: santaMarkerHtml(direction),
          iconSize: [56, 56],
          iconAnchor: [28, 28],
        }),
        zIndexOffset: 1000,
      }).addTo(map);
      lastDirection.current = direction;
    } else if (lastDirection.current !== direction) {
      santaMarker.current.setIcon(
        L.divIcon({
          className: 'santa-sleigh-marker-div',
          html: santaMarkerHtml(direction),
          iconSize: [56, 56],
          iconAnchor: [28, 28],
        })
      );
      lastDirection.current = direction;
    }
    santaMarker.current.setLatLng([lat, lng]);

    // Route trail.
    if (route.length > 1) {
      const coords = route.map((d: Destination) => [d.location.lat, d.location.lng] as [number, number]);
      if (routeLine.current) {
        routeLine.current.setLatLngs(coords);
      } else {
        routeLine.current = L.polyline(coords, {
          color: '#ef4444',
          weight: 3,
          opacity: 0.6,
          dashArray: '10, 10',
        }).addTo(map);
      }
    }
  };

  // Sync marker + route whenever Santa's snapshot changes.
  useEffect(() => {
    if (!view3D && santa && mapInstance.current) {
      updateMap();
    }
  }, [santa, view3D]);

  // Re-sync the marker when switching from 3D back to 2D.
  useEffect(() => {
    if (!view3D && mapInstance.current && santa) {
      const timer = setTimeout(() => updateMap(), 50);
      return () => clearTimeout(timer);
    }
  }, [view3D]);

  /* ---------------------------------------------------------------- */
  /* Secret preview code                                               */
  /* ---------------------------------------------------------------- */
  const handleSecretCodeInput = (e: React.KeyboardEvent) => {
    if (e.key >= '0' && e.key <= '9') {
      const newCode = (secretCode + e.key).slice(-3);
      setSecretCode(newCode);
      if (newCode === '333') {
        localStorage.setItem('santaTrackerSecretCode', '333');
        setPreviewMode(true);
      }
    } else if (e.key === 'Escape') {
      setSecretCode('');
      localStorage.removeItem('santaTrackerSecretCode');
      setPreviewMode(false);
    }
  };

  if (loading) {
    return (
      <Card className="p-8 bg-white/10 backdrop-blur-md border-white/20">
        <div className="text-center text-white">
          <Plane className="w-16 h-16 mx-auto mb-4 animate-bounce" />
          <p className="text-xl">Loading Santa Tracker from the Google Santa API…</p>
        </div>
      </Card>
    );
  }

  if (error || !info) {
    return (
      <Card className="p-8 bg-white/10 backdrop-blur-md border-white/20">
        <div className="text-center text-white">
          <p className="text-xl text-red-300">{error || 'Santa tracker unavailable.'}</p>
          <p className="text-sm text-white/60 mt-2">Try again later — the API may be off-season.</p>
        </div>
      </Card>
    );
  }

  const hasLaunched = previewMode || (santa?.launched ?? false);
  const currentStop = santa?.currentStop ?? null;

  return (
    <div className="space-y-4" onKeyDown={handleSecretCodeInput}>
      <Card className="p-4 bg-gradient-to-br from-red-600/30 to-green-700/30 border-4 border-yellow-400/70 backdrop-blur-md">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
          <h2 className="text-2xl font-bold text-white flex items-center gap-2">
            <Plane className="w-6 h-6 text-yellow-300" />
            Track Santa
            <Badge className={`ml-1 ${hasLaunched ? 'bg-green-500' : 'bg-yellow-500'} text-white`}>
              {previewMode ? 'Preview' : hasLaunched ? santa?.status || 'Flying!' : 'Preparing'}
            </Badge>
          </h2>
          <div className="flex flex-wrap gap-2">
            <Button
              onClick={() => setView3D(false)}
              variant={!view3D ? 'default' : 'outline'}
              size="sm"
              className={!view3D ? 'bg-yellow-400 text-black' : 'bg-white/10 text-white'}
            >
              <MapPin className="w-4 h-4 mr-1" />
              2D Map
            </Button>
            <Button
              onClick={() => setView3D(true)}
              variant={view3D ? 'default' : 'outline'}
              size="sm"
              className={view3D ? 'bg-yellow-400 text-black' : 'bg-white/10 text-white'}
            >
              <Globe2 className="w-4 h-4 mr-1" />
              3D Globe
            </Button>
            <Button
              onClick={() => pip.toggle()}
              disabled={!pip.supported}
              title={pip.supported ? 'Open the tracker in a Picture-in-Picture window' : 'Picture-in-Picture is not supported in this browser'}
              variant="outline"
              size="sm"
              className="bg-white/10 text-white border-white/30 hover:bg-white/20 disabled:opacity-40"
            >
              <PictureInPicture2 className="w-4 h-4 mr-1" />
              {pip.pipWindow ? 'Close PiP' : 'Track in PiP'}
            </Button>
          </div>
        </div>

        {!pip.supported && (
          <p className="text-xs text-white/60 mb-2">
            Picture-in-Picture needs a browser that supports Document Picture-in-Picture (Chrome or Edge 116+).
          </p>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,380px)_minmax(0,1fr)] gap-4">
          {/* Stats panel (matches the tracker profile design) */}
          <div className="space-y-3 min-w-0">
            <SantaStatsPanel santa={santa} info={info} now={now} />
            <SantaCityFeed santa={santa} stream={stream} />

            <div className="bg-white/10 rounded-lg p-2.5 backdrop-blur-sm flex items-center justify-between">
              <div>
                <div className="flex items-center gap-1.5 text-white/80 mb-1">
                  <Gift className="w-3.5 h-3.5" />
                  <span className="font-semibold text-xs">Gifts delivered</span>
                </div>
                <p className="text-white text-xl font-extrabold tabular-nums">
                  {(santa?.giftsDelivered ?? 0).toLocaleString('en-US')}
                </p>
              </div>
              <Gift className="w-8 h-8 text-yellow-300/70" aria-hidden="true" />
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div className="bg-white/10 rounded-lg p-2.5 backdrop-blur-sm">
                <div className="flex items-center gap-1.5 text-white/80 mb-1">
                  <Compass className="w-3.5 h-3.5" />
                  <span className="font-semibold text-xs">Heading</span>
                </div>
                <p className="text-white text-sm">
                  {santa && !santa.isAtStop
                    ? `${compassLabel(santa.heading)} · ${Math.round(santa.heading)}°`
                    : 'At stop'}
                </p>
              </div>
              <div className="bg-white/10 rounded-lg p-2.5 backdrop-blur-sm">
                <div className="flex items-center gap-1.5 text-white/80 mb-1">
                  <Gauge className="w-3.5 h-3.5" />
                  <span className="font-semibold text-xs">Speed</span>
                </div>
                <p className="text-white text-sm">
                  {santa && !santa.isAtStop ? `${Math.round(santa.speedKmh).toLocaleString()} km/h` : '0 km/h'}
                </p>
              </div>
            </div>

            {!hasLaunched && (
              <div className="bg-blue-500/20 border-2 border-blue-400/50 rounded-lg p-4">
                <p className="text-sm mb-1 font-semibold text-white">ℹ️ Information</p>
                <p className="text-sm leading-relaxed text-white">
                  Santa has not taken off yet. Check back on Christmas Eve to track his journey
                  (or type the secret code to preview the tracker).
                </p>
              </div>
            )}

            {currentStop?.population ? (
              <div className="bg-white/10 rounded-lg p-2.5 backdrop-blur-sm">
                <div className="flex items-center gap-1.5 text-white/80 mb-1">
                  <Clock className="w-3.5 h-3.5" />
                  <span className="font-semibold text-xs">Current city population</span>
                </div>
                <p className="text-white text-sm">{currentStop.population.toLocaleString()}</p>
              </div>
            ) : null}
          </div>

          {/* Map / 3D globe */}
          <div className="relative h-[520px] lg:h-[620px] rounded-xl overflow-hidden border border-white/15 bg-black/20">
            {!view3D ? (
              <div ref={mapRef} className="w-full h-full" />
            ) : (
              <div className="w-full h-full bg-gradient-to-b from-blue-900 to-black">
                <SantaTracker3D santaState={santa} route={route} />
              </div>
            )}
          </div>
        </div>
      </Card>

      {/* Picture-in-Picture window content */}
      <PipPortal pipWindow={pip.pipWindow}>
        <SantaTrackerPip santa={santa} info={info} now={now} stream={stream} />
      </PipPortal>
    </div>
  );
}
