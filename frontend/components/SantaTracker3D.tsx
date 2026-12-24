import { useEffect, useRef, useState } from 'react';
import { bearingDeg } from '@/lib/googleSantaService';
import type { Destination, SantaLiveState } from '@/types/santa';

/* ================================================================== */
/* Tiny 3D engine (same projection as before, extended with a real     */
/* 3D Santa + sleigh model built from projected primitives).           */
/* ================================================================== */

interface P3 { x: number; y: number; z: number }
interface Face { pts: P3[]; color: [number, number, number] }
interface RGB { r: number; g: number; b: number }

const V = (x: number, y: number, z: number): P3 => ({ x, y, z });
const norm3 = (a: P3): P3 => {
  const l = Math.hypot(a.x, a.y, a.z) || 1;
  return { x: a.x / l, y: a.y / l, z: a.z / l };
};
const cross3 = (a: P3, b: P3): P3 =>
  V(a.y * b.z - a.z * b.y, a.z * b.x - a.x * b.z, a.x * b.y - a.y * b.x);
const dot3 = (a: P3, b: P3) => a.x * b.x + a.y * b.y + a.z * b.z;
const shortestAngleDelta = (from: number, to: number) => {
  let d = ((to - from) % 360 + 360) % 360;
  if (d > 180) d -= 360;
  return d;
};

const C = {
  coat: [217, 43, 43] as [number, number, number],
  coatDark: [163, 26, 26] as [number, number, number],
  trim: [250, 250, 250] as [number, number, number],
  skin: [246, 201, 162] as [number, number, number],
  beard: [255, 255, 255] as [number, number, number],
  belt: [43, 33, 25] as [number, number, number],
  gold: [240, 180, 41] as [number, number, number],
  goldDark: [185, 138, 20] as [number, number, number],
  sack: [138, 90, 43] as [number, number, number],
  reindeer: [138, 90, 43] as [number, number, number],
  antler: [109, 69, 32] as [number, number, number],
  redNose: [255, 82, 82] as [number, number, number],
  dark: [38, 21, 15] as [number, number, number],
  holly: [46, 139, 87] as [number, number, number],
  purple: [138, 90, 139] as [number, number, number],
};

/** Axis-aligned box → six quads. */
function addBox(faces: Face[], cx: number, cy: number, cz: number, sx: number, sy: number, sz: number, color: [number, number, number]) {
  const hx = sx / 2, hy = sy / 2, hz = sz / 2;
  const p = (x: number, y: number, z: number) => V(cx + x * hx, cy + y * hy, cz + z * hz);
  faces.push(
    { pts: [p(-1, -1, 1), p(1, -1, 1), p(1, 1, 1), p(-1, 1, 1)], color },        // front
    { pts: [p(1, -1, -1), p(-1, -1, -1), p(-1, 1, -1), p(1, 1, -1)], color },    // back
    { pts: [p(1, -1, 1), p(1, -1, -1), p(1, 1, -1), p(1, 1, 1)], color },        // right
    { pts: [p(-1, -1, -1), p(-1, -1, 1), p(-1, 1, 1), p(-1, 1, -1)], color },    // left
    { pts: [p(-1, 1, 1), p(1, 1, 1), p(1, 1, -1), p(-1, 1, -1)], color },        // top
    { pts: [p(-1, -1, -1), p(1, -1, -1), p(1, -1, 1), p(-1, -1, 1)], color },    // bottom
  );
}

/** Low-poly sphere → lat/long quads. */
function addSphere(faces: Face[], cx: number, cy: number, cz: number, r: number, color: [number, number, number], rings = 3, segs = 8) {
  for (let i = 0; i < rings; i++) {
    const latA = -Math.PI / 2 + (Math.PI * i) / rings;
    const latB = -Math.PI / 2 + (Math.PI * (i + 1)) / rings;
    for (let j = 0; j < segs; j++) {
      const lonA = (2 * Math.PI * j) / segs;
      const lonB = (2 * Math.PI * (j + 1)) / segs;
      const pt = (lat: number, lon: number) =>
        V(cx + r * Math.cos(lat) * Math.cos(lon), cy + r * Math.sin(lat), cz + r * Math.cos(lat) * Math.sin(lon));
      faces.push({
        pts: [pt(latA, lonA), pt(latB, lonA), pt(latB, lonB), pt(latA, lonB)],
        color,
      });
    }
  }
}

/* ------------------------------------------------------------------ */
/* Santa + sleigh + reindeer, all in real model space (building it     */
/* once; animating via transform, not by redrawing art).               */
/* Coordinates: x = right, y = up, z = forward (flight direction).     */
/* ------------------------------------------------------------------ */
function buildSantaModel(): Face[] {
  const f: Face[] = [];

  // --- Sleigh hull ---
  addBox(f, 0, 0, -0.1, 1.6, 0.55, 3.2, C.coat);
  addBox(f, 0, 0.28, -0.1, 1.7, 0.12, 3.3, C.coatDark);
  addBox(f, 0, 0.3, -0.1, 1.68, 0.1, 3.28, C.gold);
  // curled nose (stacked, shrinking)
  addBox(f, 0, 0.62, 1.4, 1.2, 0.5, 0.6, C.coat);
  addBox(f, 0, 0.95, 1.35, 1.0, 0.45, 0.5, C.coat);
  addSphere(f, 0, 1.1, 1.3, 0.3, C.gold);
  // curled tail
  addBox(f, 0, 0.55, -1.6, 1.1, 0.4, 0.4, C.coat);
  addSphere(f, 0, 0.85, -1.62, 0.24, C.gold);
  // bench
  addBox(f, 0, 0.32, -1.0, 1.3, 0.14, 1.0, C.trim);

  // --- Runners + struts ---
  addBox(f, -0.78, -0.42, 0, 0.09, 0.1, 3.7, C.gold);
  addBox(f, 0.78, -0.42, 0, 0.09, 0.1, 3.7, C.gold);
  for (const sx of [-0.74, 0.74]) {
    for (const sz of [-1.15, 1.15]) {
      addBox(f, sx, -0.26, sz, 0.07, 0.32, 0.09, C.goldDark);
    }
  }

  // --- Santa, seated facing forward ---
  addSphere(f, 0, 0.75, -0.55, 0.52, C.coat, 4, 8);              // torso
  addBox(f, 0, 0.62, -0.55, 1.02, 0.15, 0.5, C.belt);            // belt
  addBox(f, 0, 0.62, -0.55, 0.18, 0.18, 0.22, C.gold);           // buckle
  addBox(f, 0, 0.42, -0.55, 1.0, 0.14, 1.0, C.trim);             // coat hem trim
  addSphere(f, 0, 1.44, -0.55, 0.34, C.skin, 3, 8);              // head
  addSphere(f, 0.02, 1.3, -0.42, 0.3, C.beard, 3, 8);            // beard (front-lower)
  addSphere(f, 0, 1.46, -0.36, 0.1, C.skin, 2, 6);               // nose
  addBox(f, -0.13, 1.53, -0.78, 0.07, 0.07, 0.05, C.dark);       // eyes
  addBox(f, 0.13, 1.53, -0.78, 0.07, 0.07, 0.05, C.dark);
  addSphere(f, 0, 1.62, -0.62, 0.36, C.coat, 3, 8);              // hat
  addBox(f, 0, 1.4, -0.58, 0.74, 0.13, 0.4, C.trim);             // hat band
  addBox(f, 0, 1.82, -0.74, 0.3, 0.24, 0.34, C.coat);            // hat flop back
  addSphere(f, 0, 1.72, -0.92, 0.13, C.trim, 2, 6);              // pompom
  addBox(f, -0.6, 0.85, -0.4, 0.24, 0.24, 0.75, C.coat);         // arms
  addBox(f, 0.6, 0.85, -0.4, 0.24, 0.24, 0.75, C.coat);
  addSphere(f, -0.6, 0.9, -0.06, 0.14, C.trim, 2, 6);            // mittens
  addSphere(f, 0.6, 0.9, -0.06, 0.14, C.trim, 2, 6);
  addBox(f, -0.26, 0.4, 0.3, 0.26, 0.2, 0.5, C.dark);            // boots
  addBox(f, 0.26, 0.4, 0.3, 0.26, 0.2, 0.5, C.dark);

  // --- Gift sack behind him ---
  addSphere(f, 0, 0.72, -1.32, 0.46, C.sack, 3, 8);
  addSphere(f, 0, 1.1, -1.32, 0.2, C.sack, 2, 6);
  addBox(f, 0, 1.02, -1.32, 0.16, 0.14, 0.5, C.gold);            // rope tie

  // --- Reins ---
  addBox(f, 0.45, 0.8, 0.9, 0.03, 0.03, 1.9, C.dark);
  addBox(f, -0.45, 0.8, 0.9, 0.03, 0.03, 1.9, C.dark);

  // --- Two reindeer, staggered ahead ---
  for (const [dx, dz] of [[-0.42, 2.45], [0.42, 2.85]] as const) {
    addBox(f, dx, 0.38, dz, 0.4, 0.36, 1.05, C.reindeer);        // body
    addBox(f, dx, 0.72, dz + 0.5, 0.22, 0.5, 0.26, C.reindeer);  // neck
    addSphere(f, dx, 0.96, dz + 0.55, 0.17, C.reindeer, 2, 6);   // head
    addSphere(f, dx, 0.9, dz + 0.68, 0.07, C.redNose, 2, 4);     // glowing nose
    // antlers
    addBox(f, dx - 0.09, 1.22, dz + 0.55, 0.05, 0.3, 0.05, C.antler);
    addBox(f, dx + 0.09, 1.22, dz + 0.55, 0.05, 0.3, 0.05, C.antler);
    addBox(f, dx - 0.16, 1.32, dz + 0.55, 0.14, 0.04, 0.04, C.antler);
    addBox(f, dx + 0.16, 1.32, dz + 0.55, 0.14, 0.04, 0.04, C.antler);
    // legs
    for (const [lx, lz] of [[-0.13, -0.35], [0.13, -0.35], [-0.13, 0.35], [0.13, 0.35]] as const) {
      addBox(f, dx + lx, 0.02, dz + lz, 0.08, 0.55, 0.08, C.antler);
    }
  }

  // --- Presents poking out of the sack ---
  addBox(f, 0.3, 1.05, -1.45, 0.36, 0.3, 0.36, C.holly);
  addBox(f, 0.3, 1.05, -1.45, 0.4, 0.06, 0.06, C.trim);
  addBox(f, 0.3, 1.05, -1.45, 0.06, 0.06, 0.4, C.trim);
  addBox(f, -0.3, 1.0, -1.28, 0.3, 0.26, 0.3, C.purple);
  addBox(f, -0.3, 1.0, -1.28, 0.34, 0.05, 0.05, C.trim);

  return f;
}

const SANTA_MODEL: Face[] = buildSantaModel();
const MODEL_SCALE = 0.052; // model units → world units
const LIGHT = norm3(V(0.35, 0.85, 0.4));

/**
 * Solve the X→Y camera rotation that puts a lat/lng surface point exactly
 * at screen center, facing the viewer (depth = -1). The projection applies
 * rotation.x then rotation.y, so for the unit surface point
 * (px, py, pz) = (cos lat · cos lng, sin lat, -cos lat · sin lng) the
 * inverse rotation is x = atan2(-py, -pz), y = asin(-px).
 */
function rotationToPointStatic(lat: number, lng: number) {
  const latR = (lat * Math.PI) / 180;
  const lngR = (lng * Math.PI) / 180;
  const px = Math.cos(latR) * Math.cos(lngR);
  const py = Math.sin(latR);
  const pz = -Math.cos(latR) * Math.sin(lngR);
  return {
    x: Math.atan2(-py, -pz),
    y: Math.asin(Math.max(-1, Math.min(1, -px))),
  };
}

/** Santa's default parked position, used for the initial camera. */
const SANTA_DEFAULT_LOCATION = { lat: 66.55, lng: 25.84 };

/* ================================================================== */
/* Component                                                           */
/* ================================================================== */

interface SantaTracker3DProps {
  currentDestination?: Destination | null;
  route: Destination[];
  santaState: SantaLiveState | null;
}

export default function SantaTracker3D({ currentDestination, route, santaState }: SantaTracker3DProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const animationRef = useRef<number | null>(null);
  // Start facing the North Pole area (Santa's default parked position).
  const [rotation, setRotation] = useState(() =>
    rotationToPointStatic(SANTA_DEFAULT_LOCATION.lat, SANTA_DEFAULT_LOCATION.lng)
  );
  const [zoom, setZoom] = useState(1.5);
  const dragRef = useRef({ isDragging: false, lastX: 0, lastY: 0 });
  const displayRef = useRef({ heading: 0, lat: 66.55, lng: 25.84, alt: 0, pitch: 0 });

  useEffect(() => {
    if (!canvasRef.current) return;
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const resizeCanvas = () => {
      canvas.width = canvas.offsetWidth;
      canvas.height = canvas.offsetHeight;
    };
    resizeCanvas();
    window.addEventListener('resize', resizeCanvas);

    let lastFrame = Date.now();
    const animate = () => {
      const now = Date.now();
      try {
        step(ctx, canvas.width, canvas.height, now, Math.min(0.1, (now - lastFrame) / 1000));
      } catch (err) {
        console.error('[Santa3D] frame error:', err);
        return; // stop the loop; the error is surfaced in the console
      }
      lastFrame = now;
      animationRef.current = requestAnimationFrame(animate);
    };
    animate();

    return () => {
      window.removeEventListener('resize', resizeCanvas);
      if (animationRef.current) cancelAnimationFrame(animationRef.current);
    };
  }, [rotation, zoom, santaState, route]);

  const latLngToXYZ = (lat: number, lng: number, radius: number) => {
    const phi = ((90 - lat) * Math.PI) / 180;
    const theta = ((lng + 180) * Math.PI) / 180;
    return {
      x: -(radius * Math.sin(phi) * Math.cos(theta)),
      y: radius * Math.cos(phi),
      z: radius * Math.sin(phi) * Math.sin(theta),
    };
  };

  /**
   * Orthographic projection: rotate about X, then about Y. Positive depth
   * (z) points away from the viewer; faces with z > 0 are behind the globe.
   */
  const project3DTo2D = (x: number, y: number, z: number, width: number, height: number) => {
    const cosX = Math.cos(rotation.x);
    const sinX = Math.sin(rotation.x);
    const cosY = Math.cos(rotation.y);
    const sinY = Math.sin(rotation.y);

    const y1 = y * cosX - z * sinX;
    const z1 = y * sinX + z * cosX;
    const x2 = x * cosY - z1 * sinY;
    const z2 = x * sinY + z1 * cosY;

    const scale = 200 * zoom;
    return { x: width / 2 + x2 * scale, y: height / 2 - y1 * scale, z: z2 };
  };

  /** Advance Santa's displayed pose + render the whole scene. */
  const step = (ctx: CanvasRenderingContext2D, width: number, height: number, now: number, dt: number) => {
    const state = santaState;

    // ---- Targets derived from the live state ----
    let targetHeading = 0;
    let targetPitch = 0;
    let targetAlt = 0;
    let targetLat = 66.55;
    let targetLng = 25.84;

    if (state) {
      targetLat = state.currentLocation.lat;
      targetLng = state.currentLocation.lng;
      if (state.isAtStop) {
        // Parked: face the next stop so turns start before takeoff.
        if (state.currentStop && state.nextDestination &&
            (state.currentStop.location.lat !== state.nextDestination.location.lat ||
             state.currentStop.location.lng !== state.nextDestination.location.lng)) {
          targetHeading = bearingDeg(state.currentStop.location, state.nextDestination.location);
        }
        targetAlt = 0;
        targetPitch = 0;
      } else {
        targetHeading = state.heading;
        const p = state.legProgress;
        // Climb during the first 15% of a leg, descend during the last 15%.
        if (p < 0.15) targetPitch = Math.sin((p / 0.15) * (Math.PI / 2)) * 0.55;
        else if (p > 0.85) targetPitch = -Math.sin(((p - 0.85) / 0.15) * (Math.PI / 2)) * 0.55;
        targetAlt = 0.06 * Math.min(1, Math.min(p, 1 - p) / 0.15);
      }
    }

    // ---- Smooth the displayed pose (per-frame exponential approach) ----
    const d = displayRef.current;
    const k = 1 - Math.exp(-6 * dt);
    d.heading += shortestAngleDelta(d.heading, targetHeading) * k;
    d.lat += (targetLat - d.lat) * k;
    d.lng += (targetLng - d.lng) * k;
    d.alt += (targetAlt - d.alt) * k;
    d.pitch += (targetPitch - d.pitch) * k;

    render(ctx, width, height, d, now);
  };

  const render = (
    ctx: CanvasRenderingContext2D,
    width: number,
    height: number,
    pose: { heading: number; lat: number; lng: number; alt: number; pitch: number },
    now: number,
  ) => {
    ctx.fillStyle = '#0a0a1a';
    ctx.fillRect(0, 0, width, height);
    drawStars(ctx, width, height);

    const earthRadius = 1;
    drawGlobe(ctx, width, height, earthRadius);
    drawRoute(ctx, width, height, earthRadius);
    drawTrail(ctx, width, height, earthRadius, pose);
    if (pose) drawSanta3D(ctx, width, height, earthRadius, pose, now);
    drawAtmosphere(ctx, width, height, earthRadius);
  };

  const drawStars = (ctx: CanvasRenderingContext2D, width: number, height: number) => {
    ctx.fillStyle = '#ffffff';
    for (let i = 0; i < 200; i++) {
      ctx.globalAlpha = Math.random() * 0.8 + 0.2;
      ctx.fillRect(Math.random() * width, Math.random() * height, Math.random() * 2, Math.random() * 2);
    }
    ctx.globalAlpha = 1;
  };

  const drawGlobe = (ctx: CanvasRenderingContext2D, width: number, height: number, radius: number) => {
    const segments = 32;
    const rings = 16;
    const dayNightRotation = (((Date.now() / 1000) % 86400) / 86400) * Math.PI * 2;

    for (let ring = 0; ring < rings; ring++) {
      for (let seg = 0; seg < segments; seg++) {
        const lat1 = -90 + (ring * 180) / rings;
        const lat2 = -90 + ((ring + 1) * 180) / rings;
        const lng1 = -180 + (seg * 360) / segments;
        const lng2 = -180 + ((seg + 1) * 360) / segments;

        const p1 = latLngToXYZ(lat1, lng1, radius);
        const p2 = latLngToXYZ(lat1, lng2, radius);
        const p3 = latLngToXYZ(lat2, lng2, radius);
        const p4 = latLngToXYZ(lat2, lng1, radius);

        const proj1 = project3DTo2D(p1.x, p1.y, p1.z, width, height);
        const proj2 = project3DTo2D(p2.x, p2.y, p2.z, width, height);
        const proj3 = project3DTo2D(p3.x, p3.y, p3.z, width, height);
        const proj4 = project3DTo2D(p4.x, p4.y, p4.z, width, height);

        if (proj1.z > 0 || proj2.z > 0 || proj3.z > 0 || proj4.z > 0) continue;

        const avgZ = (proj1.z + proj2.z + proj3.z + proj4.z) / 4;
        const isLit = Math.cos(lng1 * (Math.PI / 180) + dayNightRotation) > 0;
        const base = isLit ? { r: 40, g: 80, b: 140 } : { r: 10, g: 20, b: 40 };
        const brightness = Math.max(0.3, 1 + avgZ * 0.5);

        ctx.fillStyle = `rgb(${Math.floor(base.r * brightness)}, ${Math.floor(base.g * brightness)}, ${Math.floor(base.b * brightness)})`;
        ctx.beginPath();
        ctx.moveTo(proj1.x, proj1.y);
        ctx.lineTo(proj2.x, proj2.y);
        ctx.lineTo(proj3.x, proj3.y);
        ctx.lineTo(proj4.x, proj4.y);
        ctx.closePath();
        ctx.fill();
        ctx.strokeStyle = 'rgba(100, 150, 200, 0.2)';
        ctx.lineWidth = 0.5;
        ctx.stroke();
      }
    }
  };

  const drawAtmosphere = (ctx: CanvasRenderingContext2D, width: number, height: number, radius: number) => {
    const center = project3DTo2D(0, 0, 0, width, height);
    // Under orthographic projection a sphere's silhouette is always a circle of
    // `radius` · pixel-scale, independent of camera rotation — deriving the size
    // from a single edge point collapses when rotation.y ≈ ±90° and leaves a
    // degenerate mini-ring at screen center.
    const atmosphereRadius = 200 * zoom * radius;

    const gradient = ctx.createRadialGradient(
      center.x, center.y, atmosphereRadius * 0.95,
      center.x, center.y, atmosphereRadius * 1.15
    );
    gradient.addColorStop(0, 'rgba(100, 150, 255, 0)');
    gradient.addColorStop(0.5, 'rgba(100, 150, 255, 0.3)');
    gradient.addColorStop(1, 'rgba(100, 150, 255, 0)');

    ctx.fillStyle = gradient;
    ctx.beginPath();
    ctx.arc(center.x, center.y, atmosphereRadius * 1.15, 0, Math.PI * 2);
    ctx.fill();
  };

  /** Index of the stop Santa is currently at/near. */
  const currentRouteIndex = () => {
    if (santaState?.currentStop) {
      const idx = route.findIndex((d) => d.id === santaState.currentStop!.id);
      if (idx >= 0) return idx;
    }
    if (currentDestination) {
      const idx = route.findIndex((d) => d.id === currentDestination.id);
      if (idx >= 0) return idx;
    }
    return -1;
  };

  const drawRoute = (ctx: CanvasRenderingContext2D, width: number, height: number, radius: number) => {
    if (route.length < 2) return;
    const idx = currentRouteIndex();
    if (idx === -1) return;

    const drawPath = (destinations: Destination[]) => {
      if (destinations.length < 2) return;
      // Subdivide so the line is genuinely clipped at the globe's horizon
      // instead of zig-zagging across the visible face.
      ctx.beginPath();
      let pathOpen = false;
      destinations.forEach((dest, i) => {
        const a = dest.location;
        const b = destinations[i + 1]?.location;
        const sub = b
          ? Array.from({ length: 11 }, (_, s) => {
              const f = s / 10;
              return { lat: a.lat + (b.lat - a.lat) * f, lng: a.lng + (b.lng - a.lng) * f };
            })
          : [a];
        sub.forEach(({ lat, lng }) => {
          const pos = latLngToXYZ(lat, lng, radius * 1.01);
          const proj = project3DTo2D(pos.x, pos.y, pos.z, width, height);
          if (proj.z < 0.05) {
            if (pathOpen) ctx.lineTo(proj.x, proj.y);
            else {
              ctx.moveTo(proj.x, proj.y);
              pathOpen = true;
            }
          } else {
            pathOpen = false;
          }
        });
      });
      ctx.stroke();
    };

    ctx.strokeStyle = 'rgba(239, 68, 68, 0.3)';
    ctx.lineWidth = 2;
    ctx.setLineDash([]);
    drawPath(route.slice(0, idx + 1));

    ctx.strokeStyle = 'rgba(239, 68, 68, 0.6)';
    ctx.lineWidth = 2;
    ctx.setLineDash([5, 5]);
    drawPath(route.slice(idx));
    ctx.setLineDash([]);
  };

  /** Golden trail behind Santa, along the leg he just flew. */
  const drawTrail = (
    ctx: CanvasRenderingContext2D,
    width: number,
    height: number,
    radius: number,
    pose: { lat: number; lng: number },
  ) => {
    const state = santaState;
    if (!state || state.isAtStop || !state.currentStop || !state.nextDestination) return;
    const a = state.currentStop.location;
    const b = state.nextDestination.location;
    const p = state.legProgress;

    const pts: { x: number; y: number }[] = [];
    for (let i = 0; i <= 10; i++) {
      const f = Math.max(0, p - (i * Math.min(0.12, p)) / 10);
      const pos = latLngToXYZ(a.lat + (b.lat - a.lat) * f, a.lng + (b.lng - a.lng) * f, radius * (1.015 + 0.06 * Math.min(1, Math.min(f, 1 - f) / 0.15)));
      const proj = project3DTo2D(pos.x, pos.y, pos.z, width, height);
      if (proj.z < 0.05) pts.push({ x: proj.x, y: proj.y });
    }
    for (let i = 1; i < pts.length; i++) {
      const alpha = 0.35 * (1 - i / pts.length);
      ctx.strokeStyle = `rgba(255, 215, 0, ${alpha.toFixed(3)})`;
      ctx.lineWidth = 6 * (1 - i / pts.length) * zoom;
      ctx.beginPath();
      ctx.moveTo(pts[i - 1].x, pts[i - 1].y);
      ctx.lineTo(pts[i].x, pts[i].y);
      ctx.stroke();
    }
  };

  /* ---------------------------------------------------------------- */
  /* The 3D Santa: real orientation, smooth turns, climb/descent.      */
  /* ------------------------------------------------------------------ */
  const drawSanta3D = (
    ctx: CanvasRenderingContext2D,
    width: number,
    height: number,
    radius: number,
    pose: { heading: number; lat: number; lng: number; alt: number; pitch: number },
    _now: number,
  ) => {
    if (!santaState) return;

    // Local tangent frame at Santa's position.
    const eps = 0.02;
    const at = (lat: number, lng: number) => latLngToXYZ(lat, lng, 1);
    const here = at(pose.lat, pose.lng);
    const up = norm3(here);
    const north = norm3({
      x: at(pose.lat + eps, pose.lng).x - here.x,
      y: at(pose.lat + eps, pose.lng).y - here.y,
      z: at(pose.lat + eps, pose.lng).z - here.z,
    });
    const east = norm3(cross3(north, up));
    // note: cross(north, up) gives east with this XYZ convention
    const hRad = (pose.heading * Math.PI) / 180;
    let forward = {
      x: north.x * Math.cos(hRad) + east.x * Math.sin(hRad),
      y: north.y * Math.cos(hRad) + east.y * Math.sin(hRad),
      z: north.z * Math.cos(hRad) + east.z * Math.sin(hRad),
    };
    // Pitch (climb/dive): rotate forward/up around the right axis.
    const pRad = pose.pitch;
    const cosP = Math.cos(pRad), sinP = Math.sin(pRad);
    const rotUp = {
      x: up.x * cosP - forward.x * sinP,
      y: up.y * cosP - forward.y * sinP,
      z: up.z * cosP - forward.z * sinP,
    };
    forward = {
      x: forward.x * cosP + up.x * sinP,
      y: forward.y * cosP + up.y * sinP,
      z: forward.z * cosP + up.z * sinP,
    };

    const right = norm3(cross3(rotUp, forward));

    // Hover bob while flying.
    const bob = santaState.isAtStop ? 0 : Math.sin(Date.now() / 260) * 0.004;

    const radiusWorld = radius * (1.015 + pose.alt + bob);
    const origin = latLngToXYZ(pose.lat, pose.lng, radiusWorld);

    // Transform every model vertex: model → world → view.
    type Draw = { depth: number; color: RGB; pts: { x: number; y: number }[] };
    const draws: Draw[] = [];

    for (const face of SANTA_MODEL) {
      const projPts: { x: number; y: number }[] = [];
      const worldPts: P3[] = [];
      let zSum = 0;
      let invalid = false;

      for (const pt of face.pts) {
        const world = {
          x: origin.x + (right.x * pt.x + rotUp.x * pt.y + forward.x * pt.z) * MODEL_SCALE,
          y: origin.y + (right.y * pt.x + rotUp.y * pt.y + forward.y * pt.z) * MODEL_SCALE,
          z: origin.z + (right.z * pt.x + rotUp.z * pt.y + forward.z * pt.z) * MODEL_SCALE,
        };
        worldPts.push(world);
        const proj = project3DTo2D(world.x, world.y, world.z, width, height);
        if (Number.isNaN(proj.x)) { invalid = true; break; }
        projPts.push({ x: proj.x, y: proj.y });
        zSum += proj.z;
      }
      if (invalid) continue;

      const avgZ = zSum / face.pts.length;
      if (avgZ > 0.03) continue; // behind the globe — hidden

      // Lambert shading against a fixed key-light direction.
      const e1 = { x: worldPts[1].x - worldPts[0].x, y: worldPts[1].y - worldPts[0].y, z: worldPts[1].z - worldPts[0].z };
      const e2 = { x: worldPts[2].x - worldPts[0].x, y: worldPts[2].y - worldPts[0].y, z: worldPts[2].z - worldPts[0].z };
      const n = norm3(cross3(e1, e2));
      const brightness = 0.55 + 0.45 * Math.abs(dot3(n, LIGHT));

      draws.push({
        depth: avgZ,
        color: {
          r: Math.min(255, Math.floor(face.color[0] * brightness)),
          g: Math.min(255, Math.floor(face.color[1] * brightness)),
          b: Math.min(255, Math.floor(face.color[2] * brightness)),
        },
        pts: projPts,
      });
    }

    // Painter's algorithm: far faces first.
    draws.sort((a, b) => b.depth - a.depth);

    ctx.save();
    ctx.shadowColor = 'rgba(255, 215, 0, 0.55)';
    ctx.shadowBlur = 14;
    ctx.restore();
    for (const face of draws) {
      const pts = face.pts;
      ctx.beginPath();
      ctx.moveTo(pts[0].x, pts[0].y);
      for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i].x, pts[i].y);
      ctx.closePath();
      ctx.fillStyle = `rgb(${face.color.r}, ${face.color.g}, ${face.color.b})`;
      ctx.fill();
      ctx.strokeStyle = 'rgba(0,0,0,0.18)';
      ctx.lineWidth = 0.5;
      ctx.stroke();
    }
    ctx.restore();
  };

  /* ---------------------------------------------------------------- */
  /* Interaction                                                       */
  /* ------------------------------------------------------------------ */
  const handleMouseDown = (e: React.MouseEvent) => {
    dragRef.current = { isDragging: true, lastX: e.clientX, lastY: e.clientY };
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    if (!dragRef.current.isDragging) return;
    const dx = e.clientX - dragRef.current.lastX;
    const dy = e.clientY - dragRef.current.lastY;
    setRotation((prev) => ({ x: prev.x + dy * 0.005, y: prev.y + dx * 0.005 }));
    dragRef.current = { isDragging: true, lastX: e.clientX, lastY: e.clientY };
  };

  const handleMouseUp = () => {
    dragRef.current.isDragging = false;
  };

  const handleWheel = (e: React.WheelEvent) => {
    e.preventDefault();
    setZoom((prev) => Math.max(0.5, Math.min(3, prev - e.deltaY * 0.001)));
  };

  const handleRecenter = () => {
    const loc = santaState?.currentLocation;
    if (!loc) return;
    setRotation(rotationToPointStatic(loc.lat, loc.lng));
    setZoom(2);
  };

  return (
    <div className="relative w-full h-full">
      <canvas
        ref={canvasRef}
        className="w-full h-full cursor-move"
        onMouseDown={handleMouseDown}
        onMouseMove={handleMouseMove}
        onMouseUp={handleMouseUp}
        onMouseLeave={handleMouseUp}
        onWheel={handleWheel}
      />
      <div className="absolute top-4 left-4 bg-black/60 text-white p-3 rounded-lg text-sm space-y-1">
        <p>🖱️ Drag to rotate · scroll to zoom</p>
        <button
          onClick={handleRecenter}
          className="mt-2 px-3 py-1 bg-yellow-500 text-black rounded hover:bg-yellow-400 transition-colors"
        >
          Recenter on Santa
        </button>
      </div>
      {santaState && (santaState.currentStop || santaState.nextDestination) && (
        <div className="absolute bottom-4 left-4 bg-black/60 text-white p-3 rounded-lg">
          <p className="font-bold">
            {santaState.isAtStop ? santaState.currentStop?.city : santaState.nextDestination?.city}
          </p>
          <p className="text-sm text-gray-300">
            {santaState.isAtStop
              ? santaState.currentStop?.region
              : santaState.nextDestination?.region}
          </p>
          <p className="text-sm text-yellow-300">
            🎁 {santaState.giftsDelivered.toLocaleString()} gifts delivered
          </p>
        </div>
      )}
    </div>
  );
}
