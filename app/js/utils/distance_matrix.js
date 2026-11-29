/**
 * OpenPark - Geo Coordinate Distance Matrix Evaluator
 * Evaluates distances between a focal origin and an array of target parking lots.
 */

const EARTH_RADIUS_KM = 6371.0;

function haversineDistance(lat1, lon1, lat2, lon2) {
  const dLat = (lat2 - lat1) * Math.PI / 180;
  const dLon = (lon2 - lon1) * Math.PI / 180;
  const a = Math.sin(dLat / 2) * Math.sin(dLat / 2) +
            Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
            Math.sin(dLon / 2) * Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return EARTH_RADIUS_KM * c;
}

/**
 * Compute batch distance matrix from user origin to target locations
 * @param {{ lat: number, lon: number }} origin
 * @param {Array<{ id: any, lat: number, lon: number }>} targets
 * @returns {Array<{ id: any, distanceKm: number, distanceMeters: number }>}
 */
export function evaluateDistanceMatrix(origin, targets = []) {
  if (!origin || typeof origin.lat !== 'number' || typeof origin.lon !== 'number') {
    return [];
  }

  return targets
    .filter(t => t && typeof t.lat === 'number' && typeof t.lon === 'number')
    .map(t => {
      const dist = haversineDistance(origin.lat, origin.lon, t.lat, t.lon);
      return {
        id: t.id,
        distanceKm: Math.round(dist * 1000) / 1000,
        distanceMeters: Math.round(dist * 1000)
      };
    })
    .sort((a, b) => a.distanceMeters - b.distanceMeters);
}
