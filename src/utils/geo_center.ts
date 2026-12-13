export type CoordLike =
  | { lat: number; lon?: number; lng?: number }
  | readonly [number, number];

export function calculateBoundingCenter(
  coords: readonly CoordLike[] | null | undefined
): { lat: number; lon: number } {
  if (!coords || coords.length === 0) return { lat: 0, lon: 0 };
  let sumLat = 0;
  let sumLon = 0;
  for (const c of coords) {
    if (Array.isArray(c)) {
      sumLat += c[1];
      sumLon += c[0];
    } else {
      const obj = c as { lat: number; lon?: number; lng?: number };
      sumLat += obj.lat;
      sumLon += obj.lon !== undefined ? obj.lon : (obj.lng ?? 0);
    }
  }
  return { lat: sumLat / coords.length, lon: sumLon / coords.length };
}
