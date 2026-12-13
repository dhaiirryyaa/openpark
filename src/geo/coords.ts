import type { ValidLatLon } from '../types/openpark';

/**
 * Strictly parse a candidate coordinate without coercing `null`, `undefined`, or `""` to `0`.
 */
export function toFiniteCoord(val: unknown): number {
  if (val === null || val === undefined || val === '') return Number.NaN;
  const n = Number(val);
  return Number.isFinite(n) ? n : Number.NaN;
}

/**
 * Validates geographic latitude [-90, 90] and longitude [-180, 180],
 * explicitly rejecting null/NaN and the [0, 0] null-coercion point.
 */
export function isValidLatLon(lat: unknown, lon: unknown): boolean {
  const la = toFiniteCoord(lat);
  const lo = toFiniteCoord(lon);
  if (!Number.isFinite(la) || !Number.isFinite(lo)) return false;
  if (Math.abs(la) > 90 || Math.abs(lo) > 180) return false;
  if (la === 0 && lo === 0) return false;
  return true;
}

/**
 * Extracts and validates `{ lat, lon }` from loose API/browser objects (`lat`/`latitude`, `lon`/`lng`/`longitude`).
 */
export function parseCoordinatePair(obj: Record<string, unknown> | null | undefined): ValidLatLon | null {
  if (!obj) return null;
  const rawLat = obj.lat !== undefined ? obj.lat : obj.latitude;
  const rawLon = obj.lon !== undefined ? obj.lon : (obj.lng !== undefined ? obj.lng : obj.longitude);
  const lat = toFiniteCoord(rawLat);
  const lon = toFiniteCoord(rawLon);
  if (!isValidLatLon(lat, lon)) return null;
  return { lat, lon };
}

/**
 * Haversine distance in meters between two valid coordinates.
 */
export function calculateDistanceMeters(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const R = 6371000;
  const phi1 = (lat1 * Math.PI) / 180;
  const phi2 = (lat2 * Math.PI) / 180;
  const dphi = ((lat2 - lat1) * Math.PI) / 180;
  const dlam = ((lon2 - lon1) * Math.PI) / 180;
  const a =
    Math.sin(dphi / 2) ** 2 +
    Math.cos(phi1) * Math.cos(phi2) * Math.sin(dlam / 2) ** 2;
  return 2 * R * Math.atan2(Math.sqrt(a), Math.sqrt(Math.max(0, 1 - a)));
}

/**
 * Shortest angular delta in [-180, 180] degrees for smooth vehicle marker rotation.
 */
export function shortestAngleDiff(currentDeg: number, targetDeg: number): number {
  let diff = (targetDeg - currentDeg) % 360;
  if (diff < -180) diff += 360;
  if (diff > 180) diff -= 360;
  return diff;
}

/**
 * Compute geographic bearing in degrees [0, 360).
 */
export function bearingDegrees(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const toRad = (d: number) => (d * Math.PI) / 180;
  const p1 = toRad(lat1);
  const p2 = toRad(lat2);
  const dl = toRad(lon2 - lon1);
  const y = Math.sin(dl) * Math.cos(p2);
  const x = Math.cos(p1) * Math.sin(p2) - Math.sin(p1) * Math.cos(p2) * Math.cos(dl);
  return ((Math.atan2(y, x) * 180) / Math.PI + 360) % 360;
}

/**
 * Formats numeric distance value (km) for `#trip-rem-dist` without duplicating `"km"` suffix.
 */
export function formatRemainingDistanceKm(distanceMeters: number): string {
  const safeMeters = Math.max(0, Number.isFinite(distanceMeters) ? distanceMeters : 0);
  return safeMeters < 1000
    ? (safeMeters / 1000).toFixed(2)
    : (safeMeters / 1000).toFixed(1);
}

/**
 * Formats numeric ETA minutes for `#trip-rem-time` without duplicating `"min"` suffix.
 */
export function formatRemainingMinutes(distanceMeters: number, speedKmh = 25): number {
  const safeMeters = Math.max(0, Number.isFinite(distanceMeters) ? distanceMeters : 0);
  const speedMps = speedKmh > 5 ? (speedKmh * 1000) / 3600 : (25 * 1000) / 3600;
  return Math.max(1, Math.round(safeMeters / speedMps / 60));
}
