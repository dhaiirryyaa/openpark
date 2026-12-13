/**
 * OpenPark - Map Zoom-to-Cluster Radius Helper
 * Translates MapLibre zoom levels into spatial pin clustering radii in meters.
 */

export function getClusterRadiusMeters(zoomLevel = 15.0): number {
  const z = Math.min(20, Math.max(8, Number(zoomLevel) || 15.0));
  const radius = 180 * Math.pow(0.65, z - 14.0);
  return Math.round(Math.max(15, Math.min(1500, radius)));
}
