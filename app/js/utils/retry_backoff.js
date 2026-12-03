/**
 * OpenPark - Exponential Retry Backoff Scheduler Helper
 * Computes jittered exponential backoff delays for offline tile and API sync retries.
 */

/**
 * Compute next retry delay in milliseconds.
 * @param {number} attempt - Zero-based retry attempt index
 * @param {number} baseMs - Base interval in milliseconds
 * @param {number} maxMs - Maximum cap in milliseconds
 * @returns {number} Delay in milliseconds
 */
export function getRetryDelayMs(attempt = 0, baseMs = 800, maxMs = 20000) {
  const safeAttempt = Math.max(0, Math.min(10, Math.floor(Number(attempt) || 0)));
  const exp = Math.min(maxMs, baseMs * Math.pow(2, safeAttempt));
  const jitter = Math.round(exp * 0.1);
  return Math.min(maxMs, exp + jitter);
}
