/**
 * OpenPark - Parking Grace Period Countdown Formatter
 * Formats remaining complimentary pickup/exit grace seconds into MM:SS badges.
 */

export interface GraceCountdownState {
  formatted: string;
  isExpired: boolean;
  urgency: 'normal' | 'warning' | 'expired';
}

export function formatGraceCountdown(remainingSeconds = 0): GraceCountdownState {
  const secs = Math.max(0, Math.floor(Number(remainingSeconds) || 0));
  if (secs === 0) {
    return { formatted: '00:00', isExpired: true, urgency: 'expired' };
  }
  const mins = Math.floor(secs / 60);
  const remSecs = secs % 60;
  const formatted = `${String(mins).padStart(2, '0')}:${String(remSecs).padStart(2, '0')}`;
  const urgency = secs <= 120 ? 'warning' : 'normal';
  return { formatted, isExpired: false, urgency };
}
