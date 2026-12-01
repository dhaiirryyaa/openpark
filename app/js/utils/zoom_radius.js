/**
 * OpenPark - Map Zoom-to-Cluster Radius Helper
 * Translates MapLibre zoom levels into spatial pin clustering radii in meters.
 */

/**
 * Compute spatial pin clustering radius in meters for a given zoom level.
 * @param {number} zoomLevel - MapLibre zoom (typically 10..20)
 * @returns {number} Radius in meters
 */
export function getClusterRadiusMeters(zoomLevel = 15.0) {
  const z = Math.min(20, Math.max(8, Number(zoomLevel) || 15.0));
  // Halves roughly with each zoom step above base 14
  const radius = 180 * Math.pow(0.65, z - 14.0);
  return Math.round(Math.max(15, Math.min(1500, radius)));
}
