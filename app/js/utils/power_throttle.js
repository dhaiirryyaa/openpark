/**
 * OpenPark - Client-Side Power-Saving Throttle
 * Adjusts GPS telemetry intervals based on battery level & charging state.
 */

/**
 * Determine optimal GPS polling interval (in milliseconds)
 * @param {number} batteryLevel - Level in [0, 1]
 * @param {boolean} isCharging - Whether device is on external power
 * @returns {{ intervalMs: number, throttleMode: 'performance'|'balanced'|'battery_saver' }}
 */
export function getAdaptivePollingInterval(batteryLevel = 1.0, isCharging = true) {
  if (isCharging) {
    return { intervalMs: 2000, throttleMode: 'performance' };
  }
  if (batteryLevel < 0.20) {
    return { intervalMs: 15000, throttleMode: 'battery_saver' };
  }
  if (batteryLevel < 0.50) {
    return { intervalMs: 8000, throttleMode: 'balanced' };
  }
  return { intervalMs: 3500, throttleMode: 'performance' };
}
