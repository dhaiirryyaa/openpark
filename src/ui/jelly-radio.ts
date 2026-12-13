/**
 * OpenPark Smooth Pill & Segmented Control Interactions (120Hz GPU transforms).
 */

interface JellyWindow extends Window {
  OpenParkJellyRadio?: {
    init: () => void;
    enhanceAllBars: () => void;
  };
}

((global: JellyWindow) => {
  function reducedMotion(): boolean {
    return Boolean(global.matchMedia && global.matchMedia('(prefers-reduced-motion: reduce)').matches);
  }

  function injectStyles(): void {
    if (document.getElementById('openpark-smooth-pill-styles')) return;
    const s = document.createElement('style');
    s.id = 'openpark-smooth-pill-styles';
    s.textContent = `
      .chip-btn, .jelly-pill {
        will-change: transform;
        transition: transform 0.16s cubic-bezier(0.16, 1, 0.3, 1),
                    background-color 0.18s ease,
                    color 0.18s ease,
                    border-color 0.18s ease,
                    box-shadow 0.18s ease;
        -webkit-tap-highlight-color: transparent;
      }
      .chip-btn:hover, .jelly-pill:hover { transform: translateY(-1px); }
      .chip-btn:active, .jelly-pill:active { transform: scale(0.96); }
    `;
    document.head.appendChild(s);
  }

  function enhanceBar(bar: HTMLElement | null): void {
    if (!bar || bar.dataset.smoothBound === '1') return;
    bar.dataset.smoothBound = '1';

    bar.addEventListener('click', (ev: MouseEvent) => {
      const target = ev.target as HTMLElement | null;
      const pill = target?.closest?.('.chip-btn, .jelly-pill, button');
      if (!pill || pill.parentElement !== bar) return;
      if (reducedMotion()) return;
      if (navigator.vibrate) navigator.vibrate(6);
    });
  }

  function enhanceAllBars(): void {
    injectStyles();
    const selector =
      '.filter-chip-row, .segmented-control, .welcome-mode-row, #ai-filter-row, #explore-sort-bar, #map-style-switcher';
    document.querySelectorAll<HTMLElement>(selector).forEach(enhanceBar);
  }

  function boot(): void {
    enhanceAllBars();
    let timer: number | null = null;
    const obs = new MutationObserver(() => {
      if (timer !== null) return;
      timer = requestAnimationFrame(() => {
        timer = null;
        enhanceAllBars();
      });
    });
    if (document.body) {
      obs.observe(document.body, { childList: true, subtree: true });
    }
  }

  global.OpenParkJellyRadio = { init: boot, enhanceAllBars };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }
})(window as JellyWindow);
