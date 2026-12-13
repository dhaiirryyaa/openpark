/**
 * OpenPark - Client-Side Power-Saving Throttle
 * Adjusts GPS telemetry intervals based on battery level & charging state.
 */

export interface AdaptivePollingProfile {
  intervalMs: number;
  throttleMode: 'performance' | 'balanced' | 'battery_saver';
}

export function getAdaptivePollingInterval(
  batteryLevel = 1.0,
  isCharging = true
): AdaptivePollingProfile {
  if (isCharging) {
    return { intervalMs: 2000, throttleMode: 'performance' };
  }
  if (batteryLevel < 0.2) {
    return { intervalMs: 15000, throttleMode: 'battery_saver' };
  }
  if (batteryLevel < 0.5) {
    return { intervalMs: 8000, throttleMode: 'balanced' };
  }
  return { intervalMs: 3500, throttleMode: 'performance' };
}
