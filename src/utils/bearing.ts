export function calculateBearingDelta(b1: number, b2: number): number {
  const diff = ((b2 - b1 + 180) % 360) - 180;
  return diff < -180 ? diff + 360 : diff;
}
