/**
 * OpenPark - Adaptive Toast Notification Deduplicator
 * Prevents rapid duplicate toast spam within a configurable cooldown window.
 */

export function createToastDeduplicator(cooldownMs = 2200) {
  const recent = new Map();

  return function shouldDisplayToast(messageKey, nowMs = Date.now()) {
    const key = String(messageKey || '').trim();
    if (!key) return false;
    const prev = recent.get(key) || 0;
    if (nowMs - prev < cooldownMs) {
      return false;
    }
    recent.set(key, nowMs);
    return true;
  };
}
