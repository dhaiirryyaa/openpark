export function calculateRoadGrade(riseMeters: number, runMeters: number): number {
  if (runMeters <= 0) return 0;
  return Math.round((riseMeters / runMeters) * 100 * 10) / 10;
}
