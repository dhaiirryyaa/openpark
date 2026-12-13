/**
 * OpenPark - Compass Wind Direction Converter
 * Converts 0-360 bearing degrees into 16 cardinal/intercardinal compass points.
 */

const COMPASS_POINTS = [
  'N', 'NNE', 'NE', 'ENE',
  'E', 'ESE', 'SE', 'SSE',
  'S', 'SSW', 'SW', 'WSW',
  'W', 'WNW', 'NW', 'NNW',
] as const;

export type CompassPoint = (typeof COMPASS_POINTS)[number];

export interface CompassHeadingInfo {
  label: CompassPoint;
  degrees: number;
  deviation: number;
}

export function degreesToCompass(degrees: number): CompassHeadingInfo {
  if (typeof degrees !== 'number' || Number.isNaN(degrees)) {
    return { label: 'N', degrees: 0, deviation: 0 };
  }
  const normalized = ((degrees % 360) + 360) % 360;
  const sectorSize = 360 / 16;
  const index = Math.round(normalized / sectorSize) % 16;
  const idealDeg = index * sectorSize;
  const deviation = Math.round((normalized - idealDeg) * 10) / 10;

  return {
    label: COMPASS_POINTS[index] ?? 'N',
    degrees: Math.round(normalized * 10) / 10,
    deviation,
  };
}
