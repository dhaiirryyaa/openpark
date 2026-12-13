/**
 * OpenPark - Adaptive Toast Notification Deduplicator
 * Prevents rapid duplicate toast spam within a configurable cooldown window.
 */

export function createToastDeduplicator(
  cooldownMs = 2200
): (messageKey: string, nowMs?: number) => boolean {
  const recent = new Map<string, number>();

  return function shouldDisplayToast(messageKey: string, nowMs = Date.now()): boolean {
    const key = String(messageKey || '').trim();
    if (!key) return false;
    const prev = recent.get(key);
    if (prev !== undefined && nowMs - prev < cooldownMs) {
      return false;
    }
    recent.set(key, nowMs);
    return true;
  };
}
