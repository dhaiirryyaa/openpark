import type { ToastTone } from '../types/openpark';

/**
 * Adaptive cooldown-based deduplicator to prevent identical notification spam.
 */
export function createToastDeduplicator(cooldownMs = 2200): (messageKey: string, nowMs?: number) => boolean {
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

interface ToastElement extends HTMLDivElement {
  _hideTimer?: ReturnType<typeof setTimeout>;
  _removeTimer?: ReturnType<typeof setTimeout>;
}

const TOAST_ICONS: Record<ToastTone, string> = {
  success: '✓',
  warning: '⚠',
  error: '✕',
  info: 'ℹ',
};

/**
 * Renders deduplicated, stack-capped notification banners in `#toast-container`.
 */
export function showToastMessage(
  message: string,
  type: ToastTone = 'info',
  duration = 3000,
  maxVisible = 2
): void {
  const msgKey = String(message || '').trim();
  if (!msgKey || typeof document === 'undefined') return;

  const container = document.getElementById('toast-container');
  if (!container) {
    const legacy = document.getElementById('toast') as (HTMLElement & { _hideTimer?: ReturnType<typeof setTimeout> }) | null;
    if (legacy) {
      legacy.innerText = msgKey;
      legacy.classList.add('show');
      clearTimeout(legacy._hideTimer);
      legacy._hideTimer = setTimeout(() => legacy.classList.remove('show'), duration);
    }
    return;
  }

  const existing = Array.from(container.children).find(
    (el): el is ToastElement => el instanceof HTMLElement && el.dataset.toastMsg === msgKey
  );
  if (existing) {
    clearTimeout(existing._hideTimer);
    clearTimeout(existing._removeTimer);
    existing.className = `toast-pill toast-${type} show`;
    existing._hideTimer = setTimeout(() => {
      existing.classList.remove('show');
      existing._removeTimer = setTimeout(() => {
        existing.parentNode?.removeChild(existing);
      }, 300);
    }, duration);
    return;
  }

  while (container.children.length >= maxVisible) {
    const oldest = container.firstElementChild as ToastElement | null;
    if (!oldest) break;
    clearTimeout(oldest._hideTimer);
    clearTimeout(oldest._removeTimer);
    container.removeChild(oldest);
  }

  const pill = document.createElement('div') as ToastElement;
  pill.className = `toast-pill toast-${type}`;
  pill.dataset.toastMsg = msgKey;
  const icon = TOAST_ICONS[type] ?? 'ℹ';
  pill.innerHTML = `<span class="toast-icon">${icon}</span><span>${msgKey}</span>`;
  container.appendChild(pill);

  requestAnimationFrame(() => pill.classList.add('show'));
  pill._hideTimer = setTimeout(() => {
    pill.classList.remove('show');
    pill._removeTimer = setTimeout(() => {
      pill.parentNode?.removeChild(pill);
    }, 300);
  }, duration);
}
