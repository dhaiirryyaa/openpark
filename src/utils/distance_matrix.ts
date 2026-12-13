/**
 * OpenPark - Geo Coordinate Distance Matrix Evaluator
 * Evaluates distances between a focal origin and an array of target parking lots.
 */

const EARTH_RADIUS_KM = 6371.0;

export interface DistanceMatrixOrigin {
  lat: number;
  lon: number;
}

export interface DistanceMatrixTarget<TId = string | number> {
  id: TId;
  lat: number;
  lon: number;
}

export interface DistanceMatrixEntry<TId = string | number> {
  id: TId;
  distanceKm: number;
  distanceMeters: number;
}

function haversineDistance(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLon = ((lon2 - lon1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return EARTH_RADIUS_KM * c;
}

export function evaluateDistanceMatrix<TId = string | number>(
  origin: DistanceMatrixOrigin | null | undefined,
  targets: readonly DistanceMatrixTarget<TId>[] = []
): DistanceMatrixEntry<TId>[] {
  if (!origin || typeof origin.lat !== 'number' || typeof origin.lon !== 'number') {
    return [];
  }

  return targets
    .filter((t) => Boolean(t) && typeof t.lat === 'number' && typeof t.lon === 'number')
    .map((t) => {
      const dist = haversineDistance(origin.lat, origin.lon, t.lat, t.lon);
      return {
        id: t.id,
        distanceKm: Math.round(dist * 1000) / 1000,
        distanceMeters: Math.round(dist * 1000),
      };
    })
    .sort((a, b) => a.distanceMeters - b.distanceMeters);
}
