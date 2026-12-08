/**
 * OpenPark - Attendant Shift Handoff Countdown Helper
 * Formats remaining gate attendant shift duration for operations dashboards.
 */

/**
 * Compute remaining time label for an active attendant shift.
 * @param {string|number|Date} shiftEnd
 * @param {number} [nowMs]
 * @returns {{ label: string, minutesRemaining: number, urgent: boolean }}
 */
export function getShiftCountdownLabel(shiftEnd, nowMs = Date.now()) {
  const endMs = new Date(shiftEnd).getTime();
  if (!Number.isFinite(endMs)) {
    return { label: 'Unknown shift', minutesRemaining: 0, urgent: false };
  }

  const diffMin = Math.floor((endMs - nowMs) / 60000);
  if (diffMin <= 0) {
    return { label: 'Shift ended', minutesRemaining: 0, urgent: true };
  }
  if (diffMin <= 15) {
    return { label: `${diffMin}m left (handoff due)`, minutesRemaining: diffMin, urgent: true };
  }

  const hours = Math.floor(diffMin / 60);
  const mins = diffMin % 60;
  const label = hours > 0 ? `${hours}h ${mins}m left` : `${mins}m left`;
  return { label, minutesRemaining: diffMin, urgent: false };
}
