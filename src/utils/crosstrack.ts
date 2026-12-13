export interface LatLonPoint {
  lat: number;
  lon: number;
}

export function estimateCrosstrackError(
  lat: number,
  lon: number,
  lineStart: LatLonPoint,
  _lineEnd?: LatLonPoint
): number {
  const d13 = Math.hypot(lat - lineStart.lat, lon - lineStart.lon) * 111320;
  return Math.abs(d13);
}
