/* OpenPark UI & UX Enhancements Module v2.1 (Strict TypeScript) — Apple Liquid Glass + India-First Mobility */

import type {
  OpenParkGlobalContext,
  ParkingLot,
  ToastTone,
} from '../types/openpark.ts';

interface AIScannedSpot {
  id: string;
  name: string;
  lat: number;
  lon: number;
  category: 'empty_ground' | 'mall_parking' | 'legal_bay' | string;
  fee?: string;
}

interface PolishMapLike {
  on(event: string, layerOrFn: unknown, fn?: (ev: MapMouseEventLike) => void): void;
  getLayer(id: string): unknown;
  setFilter(layerId: string, expr: unknown): void;
  getCanvas(): HTMLCanvasElement;
  getCenter(): { lat: number; lng: number };
}

interface MapMouseEventLike {
  features?: Array<{ properties?: Record<string, unknown> }>;
  point: { x: number; y: number };
}

interface UIPolishState {
  lots?: ParkingLot[];
  selectedLot?: ParkingLot | null;
  activeFilter?: string;
  config?: {
    activeStyle?: string;
  };
  [key: string]: unknown;
}

interface UIPolishContext extends OpenParkGlobalContext {
  ParkingApp?: {
    showToast?: (msg: string, type?: ToastTone, ms?: number) => void;
  };
  WelcomeController?: {
    hide?: () => void;
  };
  AIScannerEngine?: {
    results?: AIScannedSpot[];
    scanCurrentArea?: () => void;
    selectDiscoveredSpot?: (spot: AIScannedSpot) => void;
  };
  MapEngine?: OpenParkGlobalContext['MapEngine'] & {
    map?: PolishMapLike | null;
    switchMapStyle?: (style: string) => void;
  };
  STATE?: UIPolishState;
}

interface RecentSearchStore {
  load(): string[];
  save(query: string): void;
  clear(): void;
}

interface FavoritesStore {
  getSet(): Set<string>;
  has(id: string | number): boolean;
  toggle(id: string | number): boolean;
}

interface UIPolishWindow extends Window {
  __openpark?: UIPolishContext;
  __openparkRecent?: RecentSearchStore;
  __openparkFavs?: FavoritesStore;
  __announceUI?: (msg: string) => void;
  __aiActiveCat?: string;
  __exploreSortMode?: string;
  __calcVehicle?: string;
  escapeHtml?: (str: unknown) => string;
  OpenParkUIPolish?: UIPolishManager;
  renderSpeedGaugeHUD?: typeof renderSpeedGaugeHUD;
  initNetworkBeacon?: typeof initNetworkBeacon;
}

interface UIPolishModuleEntry {
  name: string;
  initFn: (up: UIPolishManager) => void;
}

interface UIPolishManager {
  getCtx(): UIPolishContext;
  toast(msg: string, type?: ToastTone, ms?: number): void;
  isTyping(target: EventTarget | null): boolean;
  copyText(text: string | null | undefined, label?: string): void;
  escapeHtml(str: unknown): string;
  modules: UIPolishModuleEntry[];
  register(name: string, initFn: (up: UIPolishManager) => void): void;
  boot(): void;
}

(() => {
  const win = window as UIPolishWindow;

  const UIPolish: UIPolishManager = {
    getCtx(): UIPolishContext {
      return win.__openpark || {};
    },
    toast(msg: string, type: ToastTone = 'info', ms = 2200): void {
      const ctx = this.getCtx();
      if (ctx.ParkingApp && typeof ctx.ParkingApp.showToast === 'function') {
        ctx.ParkingApp.showToast(msg, type, ms);
      }
    },
    isTyping(target: EventTarget | null): boolean {
      if (!(target instanceof HTMLElement)) return false;
      const tag = (target.tagName || '').toLowerCase();
      return tag === 'input' || tag === 'textarea' || tag === 'select' || target.isContentEditable;
    },
    copyText(text: string | null | undefined, label = 'Copied'): void {
      if (!text) return;
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard
          .writeText(String(text))
          .then(() => this.toast(label, 'success', 1800))
          .catch(() => {});
      }
    },
    escapeHtml(str: unknown): string {
      if (win.escapeHtml) return win.escapeHtml(str);
      if (str === null || str === undefined) return '';
      return String(str)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#039;');
    },
    modules: [],
    register(name: string, initFn: (up: UIPolishManager) => void): void {
      this.modules.push({ name, initFn });
    },
    boot(): void {
      this.modules.forEach((m) => {
        try {
          m.initFn(this);
        } catch (err) {
          console.warn('[UIPolish]', m.name, err);
        }
      });
    },
  };

  win.OpenParkUIPolish = UIPolish;

  UIPolish.register('escapeDismiss', (up) => {
    document.addEventListener('keydown', (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return;
      const scModal = document.getElementById('modal-shortcuts');
      if (scModal && scModal.classList.contains('active')) {
        scModal.classList.remove('active');
        return;
      }
      for (const id of ['modal-receipt', 'modal-report', 'modal-traccar']) {
        const el = document.getElementById(id);
        if (el && el.classList.contains('active')) {
          el.classList.remove('active');
          return;
        }
      }
      const drawer = document.getElementById('parking-drawer');
      if (drawer && drawer.classList.contains('open')) {
        drawer.classList.remove('open');
        return;
      }
      const welcome = document.getElementById('welcome-overlay');
      if (welcome && !welcome.classList.contains('is-hidden')) {
        const ctx = up.getCtx();
        if (ctx.WelcomeController && typeof ctx.WelcomeController.hide === 'function') {
          ctx.WelcomeController.hide();
        }
      }
    });
  });

  UIPolish.register('modalBackdropDismiss', (up) => {
    ['modal-receipt', 'modal-report', 'modal-traccar'].forEach((id) => {
      const backdrop = document.getElementById(id);
      if (!backdrop) return;
      backdrop.addEventListener('click', (e: MouseEvent) => {
        if (e.target === backdrop) backdrop.classList.remove('active');
      });
    });
    const welcome = document.getElementById('welcome-overlay');
    if (welcome) {
      welcome.addEventListener('click', (e: MouseEvent) => {
        if (e.target === welcome) {
          const ctx = up.getCtx();
          if (ctx.WelcomeController && typeof ctx.WelcomeController.hide === 'function') {
            ctx.WelcomeController.hide();
          } else {
            welcome.classList.add('is-hidden');
            document.body.classList.remove('welcome-active');
          }
        }
      });
    }
  });

  UIPolish.register('slashSearchShortcut', (up) => {
    document.addEventListener('keydown', (e: KeyboardEvent) => {
      if (e.key !== '/' || up.isTyping(e.target) || e.metaKey || e.ctrlKey) return;
      e.preventDefault();
      const welcome = document.getElementById('welcome-overlay');
      const targetId =
        welcome && !welcome.classList.contains('is-hidden')
          ? 'welcome-search-input'
          : 'search-input';
      const el = document.getElementById(targetId);
      if (el instanceof HTMLInputElement) {
        el.focus();
        el.select();
      }
    });
  });

  UIPolish.register('themeShortcut', (up) => {
    document.addEventListener('keydown', (e: KeyboardEvent) => {
      if (e.key.toLowerCase() !== 't' || up.isTyping(e.target) || e.metaKey || e.ctrlKey || e.altKey)
        return;
      const btn = document.getElementById('btn-theme');
      if (btn) btn.click();
    });
  });

  UIPolish.register('aiScanShortcut', (up) => {
    document.addEventListener('keydown', (e: KeyboardEvent) => {
      if (e.key.toLowerCase() !== 'a' || up.isTyping(e.target) || e.metaKey || e.ctrlKey || e.altKey)
        return;
      const welcome = document.getElementById('welcome-overlay');
      if (welcome && !welcome.classList.contains('is-hidden')) return;
      const ctx = up.getCtx();
      if (ctx.AIScannerEngine && typeof ctx.AIScannerEngine.scanCurrentArea === 'function') {
        ctx.AIScannerEngine.scanCurrentArea();
      }
    });
  });

  UIPolish.register('nearMeShortcut', (up) => {
    document.addEventListener('keydown', (e: KeyboardEvent) => {
      if (e.key.toLowerCase() !== 'g' || up.isTyping(e.target) || e.metaKey || e.ctrlKey || e.altKey)
        return;
      const nearBtn =
        document.getElementById('btn-welcome-nearby') || document.getElementById('btn-my-location');
      if (nearBtn) nearBtn.click();
    });
  });

  UIPolish.register('shortcutsHelpModal', (up) => {
    const createModal = (): HTMLElement => {
      const existing = document.getElementById('modal-shortcuts');
      if (existing) return existing;
      const modal = document.createElement('div');
      modal.className = 'modal-backdrop';
      modal.id = 'modal-shortcuts';
      modal.setAttribute('role', 'dialog');
      modal.setAttribute('aria-modal', 'true');
      modal.innerHTML = `
        <div class="modal-sheet glass-surface" style="max-width: 390px;">
          <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;">
            <span style="font-weight:700;font-size:15px;color:var(--text-primary);">⌨️ Keyboard Shortcuts</span>
            <button id="modal-shortcuts-close" aria-label="Close shortcuts dialog" style="background:none;border:none;color:var(--text-secondary);cursor:pointer;font-size:18px;line-height:1;">&times;</button>
          </div>
          <div style="display:grid;gap:7px;font-size:12.5px;color:var(--text-primary);">
            <div style="display:flex;justify-content:space-between;"><span>Focus Search Box</span><span class="kbd-hint">/</span></div>
            <div style="display:flex;justify-content:space-between;"><span>AI Scan Map Grounds</span><span class="kbd-hint">A</span></div>
            <div style="display:flex;justify-content:space-between;"><span>Parking Near Me</span><span class="kbd-hint">G</span></div>
            <div style="display:flex;justify-content:space-between;"><span>Toggle Dark / Light Glass</span><span class="kbd-hint">T</span></div>
            <div style="display:flex;justify-content:space-between;"><span>Navigate Autocomplete</span><span class="kbd-hint">&uarr; / &darr;</span></div>
            <div style="display:flex;justify-content:space-between;"><span>Dismiss Modal / Drawer</span><span class="kbd-hint">Esc</span></div>
          </div>
        </div>
      `;
      document.body.appendChild(modal);
      modal.addEventListener('click', (e: MouseEvent) => {
        const target = e.target as HTMLElement | null;
        if (target === modal || target?.id === 'modal-shortcuts-close') {
          modal.classList.remove('active');
        }
      });
      return modal;
    };

    document.addEventListener('keydown', (e: KeyboardEvent) => {
      if (e.key !== '?' || up.isTyping(e.target)) return;
      e.preventDefault();
      createModal().classList.toggle('active');
    });
  });

  UIPolish.register('sidebarAutocompleteNav', () => {
    const bindDropdownKeyboard = (inputId: string, listId: string): void => {
      const input = document.getElementById(inputId);
      const list = document.getElementById(listId);
      if (!input || !list) return;
      let activeIdx = -1;

      const syncHighlight = (): void => {
        const items = Array.from(list.querySelectorAll<HTMLElement>('.autocomplete-item'));
        items.forEach((el, idx) => el.classList.toggle('is-active', idx === activeIdx));
        const activeItem = activeIdx >= 0 ? items[activeIdx] : undefined;
        if (activeItem) {
          activeItem.scrollIntoView({ block: 'nearest' });
        }
      };

      const obs = new MutationObserver(() => {
        activeIdx = -1;
      });
      obs.observe(list, { childList: true });

      input.addEventListener(
        'keydown',
        (e: KeyboardEvent) => {
          if (!list.classList.contains('open')) return;
          const items = Array.from(list.querySelectorAll<HTMLElement>('.autocomplete-item'));
          if (!items.length) return;
          if (e.key === 'ArrowDown') {
            e.preventDefault();
            activeIdx = (activeIdx + 1) % items.length;
            syncHighlight();
          } else if (e.key === 'ArrowUp') {
            e.preventDefault();
            activeIdx = activeIdx <= 0 ? items.length - 1 : activeIdx - 1;
            syncHighlight();
          } else if (e.key === 'Enter' && activeIdx >= 0) {
            const activeItem = items[activeIdx];
            if (!activeItem) return;
            e.preventDefault();
            e.stopImmediatePropagation();
            activeItem.click();
          }
        },
        true
      );
    };

    bindDropdownKeyboard('search-input', 'search-autocomplete-box');
    bindDropdownKeyboard('welcome-search-input', 'welcome-autocomplete-box');
  });

  UIPolish.register('searchClearAndEscape', () => {
    const input = document.getElementById('search-input');
    const clearBtn = document.getElementById('search-clear');
    const list = document.getElementById('search-autocomplete-box');
    if (!(input instanceof HTMLInputElement) || !clearBtn) return;

    const syncClear = (): void => {
      const hasVal = input.value.trim().length > 0;
      clearBtn.style.opacity = hasVal ? '1' : '0';
      clearBtn.style.pointerEvents = hasVal ? 'auto' : 'none';
    };
    input.addEventListener('input', syncClear);
    input.addEventListener('keydown', (e: KeyboardEvent) => {
      if (e.key === 'Escape' && input.value.trim().length > 0) {
        input.value = '';
        if (list) list.classList.remove('open');
        syncClear();
      }
    });
    clearBtn.addEventListener('click', () => {
      setTimeout(syncClear, 20);
    });
    syncClear();
  });

  UIPolish.register('searchSpinnerAndKbd', () => {
    const wrapper = document.querySelector<HTMLElement>('.search-wrapper');
    const clearBtn = document.getElementById('search-clear');
    if (!wrapper || !clearBtn) return;

    const spinner = document.createElement('span');
    spinner.className = 'search-spinner';
    spinner.setAttribute('aria-hidden', 'true');

    const kbd = document.createElement('span');
    kbd.className = 'kbd-hint';
    kbd.textContent = '/';
    kbd.title = 'Press / to search';

    wrapper.insertBefore(spinner, clearBtn);
    wrapper.insertBefore(kbd, clearBtn);

    const input = document.getElementById('search-input');
    if (input instanceof HTMLInputElement) {
      const updateKbd = (): void => {
        kbd.style.display =
          document.activeElement === input || input.value.trim().length > 0 ? 'none' : '';
      };
      input.addEventListener('focus', updateKbd);
      input.addEventListener('blur', updateKbd);
      input.addEventListener('input', updateKbd);
    }

    const origFetch = window.fetch.bind(window);
    let activeSearchReqs = 0;
    window.fetch = function (inputArg: RequestInfo | URL, init?: RequestInit): Promise<Response> {
      const url =
        typeof inputArg === 'string'
          ? inputArg
          : inputArg instanceof URL
            ? inputArg.toString()
            : inputArg.url || '';
      const isPlaceSearch =
        url.includes('/api/traccar/search') || url.includes('/api/places/search');
      if (isPlaceSearch) {
        activeSearchReqs++;
        wrapper.classList.add('is-loading');
      }
      return origFetch(inputArg, init).finally(() => {
        if (isPlaceSearch) {
          activeSearchReqs = Math.max(0, activeSearchReqs - 1);
          if (activeSearchReqs === 0) wrapper.classList.remove('is-loading');
        }
      });
    };
  });

  UIPolish.register('recentSearchesStore', () => {
    ['openpark_recent_searches_v1', 'openpark_recent_searches', 'openpark_recents'].forEach((k) => {
      try {
        localStorage.removeItem(k);
      } catch {
        // Ignore storage errors
      }
    });
    try {
      document
        .querySelectorAll('.recent-searches-row, #sidebar-recent-row, #welcome-recent-row')
        .forEach((el) => el.remove());
    } catch {
      // Ignore DOM cleanup errors
    }

    const KEY = 'openpark_recents_v3';
    const FORBIDDEN = [
      'debrecan',
      'svyasa',
      'mhow',
      'bgs hospital',
      'bgs',
      'stanza living',
      'stanza',
      'nift',
      'boys pg',
      'pg',
    ];
    const DEFAULT_RECENTS = ['MG Road', 'Indiranagar', 'Koramangala', 'Forum Mall'];

    const isPersonal = (str: unknown): boolean => {
      if (!str || typeof str !== 'string') return true;
      const lower = str.toLowerCase();
      return FORBIDDEN.some((f) => lower.includes(f));
    };

    win.__openparkRecent = {
      load(): string[] {
        try {
          const parsed = JSON.parse(localStorage.getItem(KEY) || '[]') as unknown;
          const raw = Array.isArray(parsed) ? parsed : [];
          const filtered = raw.filter((x): x is string => typeof x === 'string' && !isPersonal(x));
          if (raw.length !== filtered.length) {
            localStorage.setItem(KEY, JSON.stringify(filtered));
          }
          if (filtered.length > 0) return filtered.slice(0, 5);
          return [...DEFAULT_RECENTS];
        } catch {
          return [...DEFAULT_RECENTS];
        }
      },
      save(query: string): void {
        const clean = (query || '').trim();
        if (clean.length < 2 || isPersonal(clean)) return;
        const current = this.load().filter(
          (x) => !isPersonal(x) && x.toLowerCase() !== clean.toLowerCase()
        );
        const items = [clean, ...current].slice(0, 5);
        try {
          localStorage.setItem(KEY, JSON.stringify(items));
        } catch {
          // Ignore storage quota errors
        }
        window.dispatchEvent(new CustomEvent('openpark:recent-updated'));
      },
      clear(): void {
        try {
          localStorage.removeItem(KEY);
          localStorage.removeItem('openpark_recent_searches_v1');
          localStorage.removeItem('openpark_recents');
        } catch {
          // Ignore storage errors
        }
        window.dispatchEvent(new CustomEvent('openpark:recent-updated'));
      },
    };

    const hookAutocomplete = (boxId: string): void => {
      const box = document.getElementById(boxId);
      if (!box) return;
      box.addEventListener(
        'click',
        (e: MouseEvent) => {
          const target = e.target as Element | null;
          const item = target?.closest('.autocomplete-item');
          if (!item) return;
          const titleEl = item.querySelector('.autocomplete-title, strong, span') || item;
          const firstLine = (titleEl.textContent || '').trim().split('\n')[0] ?? '';
          const txt = firstLine.slice(0, 42);
          if (txt && win.__openparkRecent) win.__openparkRecent.save(txt);
        },
        true
      );
    };
    hookAutocomplete('search-autocomplete-box');
    hookAutocomplete('welcome-autocomplete-box');
  });

  UIPolish.register('sidebarRecentPills', () => {
    const searchInput = document.getElementById('search-input');
    const autoBox = document.getElementById('search-autocomplete-box');
    if (!(searchInput instanceof HTMLInputElement) || !autoBox) return;

    searchInput.addEventListener('focus', () => {
      if (!searchInput.value.trim()) {
        const items = (win.__openparkRecent && win.__openparkRecent.load()) || [];
        if (!items.length) return;
        autoBox.innerHTML =
          '<div class="autocomplete-header" style="padding: 8px 12px; font-size: 11px; font-weight: 700; color: var(--text-secondary); text-transform: uppercase; letter-spacing: 0.05em;">Recent Destinations</div>' +
          items
            .map((q) => {
              const safeQ = UIPolish.escapeHtml(q);
              return `<div class="autocomplete-item pressable" data-recent-query="${safeQ}" style="display:flex;align-items:center;gap:10px;padding:9px 12px;cursor:pointer;">
              <svg class="svg-icon-xs" style="color:var(--text-secondary);width:14px;height:14px;flex-shrink:0;" viewBox="0 0 24 24"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>
              <span class="autocomplete-title" style="font-size:13px;font-weight:500;">${safeQ}</span>
            </div>`;
            })
            .join('');
        autoBox.style.display = 'block';
      }
    });

    autoBox.addEventListener('click', (e: MouseEvent) => {
      const target = e.target as Element | null;
      const item = target?.closest('[data-recent-query]');
      if (!item) return;
      const q = item.getAttribute('data-recent-query');
      if (q) {
        searchInput.value = q;
        searchInput.dispatchEvent(new Event('input', { bubbles: true }));
      }
    });
  });

  UIPolish.register('welcomeRecentPills', () => {
    const wInput = document.getElementById('welcome-search-input');
    const wBox = document.getElementById('welcome-autocomplete-box');
    if (!(wInput instanceof HTMLInputElement) || !wBox) return;

    wInput.addEventListener('focus', () => {
      if (!wInput.value.trim()) {
        const items = (win.__openparkRecent && win.__openparkRecent.load()) || [];
        if (!items.length) return;
        wBox.innerHTML =
          '<div class="autocomplete-header" style="padding: 8px 12px; font-size: 11px; font-weight: 700; color: var(--text-secondary); text-transform: uppercase;">Recent Searches</div>' +
          items
            .slice(0, 4)
            .map((q) => {
              const safeQ = UIPolish.escapeHtml(q);
              return `<div class="autocomplete-item pressable" data-recent-query="${safeQ}" style="display:flex;align-items:center;gap:10px;padding:9px 12px;cursor:pointer;">
              <svg class="svg-icon-xs" style="color:var(--text-secondary);width:14px;height:14px;flex-shrink:0;" viewBox="0 0 24 24"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>
              <span class="autocomplete-title" style="font-size:13px;font-weight:500;">${safeQ}</span>
            </div>`;
            })
            .join('');
        wBox.style.display = 'block';
      }
    });

    wBox.addEventListener('click', (e: MouseEvent) => {
      const target = e.target as Element | null;
      const item = target?.closest('[data-recent-query]');
      if (!item) return;
      const q = item.getAttribute('data-recent-query');
      if (q) {
        wInput.value = q;
        wInput.dispatchEvent(new Event('input', { bubbles: true }));
      }
    });
  });

  UIPolish.register('welcomeTimeGreeting', () => {
    const el = document.getElementById('welcome-greeting');
    if (!el) return;
    const hr = new Date().getHours();
    const icon =
      hr < 12
        ? 'Good morning'
        : hr < 17
          ? 'Good afternoon'
          : hr < 21
            ? 'Good evening'
            : 'Good night';
    el.textContent = `${icon} • OpenPark Smart Mobility`;
  });

  UIPolish.register('welcomeThemeIconSync', () => {
    const wBtn = document.getElementById('btn-welcome-theme');
    const sBtn = document.getElementById('btn-sidebar-theme');
    const mainThemeBtn = document.getElementById('btn-theme');

    const syncIcons = (): void => {
      const theme = document.documentElement.getAttribute('data-theme');
      const sysDark =
        typeof window.matchMedia === 'function' &&
        window.matchMedia('(prefers-color-scheme: dark)').matches;
      const isDark = theme === 'dark' || (!theme && sysDark);
      const sunSvg =
        '<svg class="svg-icon-xs" viewBox="0 0 24 24"><circle cx="12" cy="12" r="5"/><line x1="12" y1="1" x2="12" y2="3"/><line x1="12" y1="21" x2="12" y2="23"/><line x1="4.22" y1="4.22" x2="5.64" y2="5.64"/><line x1="18.36" y1="18.36" x2="19.78" y2="19.78"/><line x1="1" y1="12" x2="3" y2="12"/><line x1="21" y1="12" x2="23" y2="12"/><line x1="4.22" y1="19.78" x2="5.64" y2="18.36"/><line x1="18.36" y1="5.64" x2="19.78" y2="4.22"/></svg>';
      const moonSvg =
        '<svg class="svg-icon-xs" viewBox="0 0 24 24"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/></svg>';

      if (wBtn) {
        wBtn.innerHTML = isDark ? sunSvg : moonSvg;
        wBtn.title = isDark ? 'Switch to Light Quartz' : 'Switch to Cyber Obsidian';
      }
      if (sBtn) {
        sBtn.innerHTML = isDark ? sunSvg : moonSvg;
        sBtn.title = isDark ? 'Switch to Light Quartz' : 'Switch to Cyber Obsidian';
      }
    };

    const toggleTheme = (): void => {
      const cur = document.documentElement.getAttribute('data-theme');
      const sysDark =
        typeof window.matchMedia === 'function' &&
        window.matchMedia('(prefers-color-scheme: dark)').matches;
      const isDark = cur === 'dark' || (!cur && sysDark);
      const nextTheme = isDark ? 'light' : 'dark';
      document.documentElement.setAttribute('data-theme', nextTheme);
      localStorage.setItem('openpark_glass_theme', nextTheme);
      localStorage.setItem('openpark_theme_pref', nextTheme);
      if (mainThemeBtn) mainThemeBtn.classList.toggle('active-blue', nextTheme === 'dark');
      syncIcons();
    };

    if (mainThemeBtn) mainThemeBtn.addEventListener('click', () => setTimeout(syncIcons, 30));
    if (wBtn) wBtn.addEventListener('click', () => setTimeout(syncIcons, 30));
    if (sBtn) {
      sBtn.addEventListener('click', (e: MouseEvent) => {
        e.stopPropagation();
        toggleTheme();
      });
    }
    syncIcons();
  });

  UIPolish.register('welcomeEmptySearchNudge', () => {
    const wGo = document.getElementById('btn-welcome-go');
    const wInput = document.getElementById('welcome-search-input');
    const pill = document.querySelector<HTMLElement>('.welcome-search-pill');
    if (!wGo || !(wInput instanceof HTMLInputElement) || !pill) return;

    wGo.addEventListener('click', () => {
      if (wInput.value.trim().length < 2) {
        pill.classList.remove('input-nudge');
        void pill.offsetWidth;
        pill.classList.add('input-nudge');
        wInput.focus();
      }
    });
  });

  UIPolish.register('themePersistenceSync', () => {
    const THEME_KEY = 'openpark_glass_theme';
    const saved = localStorage.getItem(THEME_KEY) || localStorage.getItem('openpark_theme_pref');
    if (saved === 'dark' || saved === 'light') {
      document.documentElement.setAttribute('data-theme', saved);
      localStorage.setItem(THEME_KEY, saved);
    }
    const saveCurrentTheme = (): void => {
      setTimeout(() => {
        const cur = document.documentElement.getAttribute('data-theme');
        if (cur === 'dark' || cur === 'light') localStorage.setItem(THEME_KEY, cur);
      }, 40);
    };
    const btn = document.getElementById('btn-theme');
    const wBtn = document.getElementById('btn-welcome-theme');
    if (btn) btn.addEventListener('click', saveCurrentTheme);
    if (wBtn) wBtn.addEventListener('click', saveCurrentTheme);
  });

  UIPolish.register('welcomeKeyboardFooterHint', () => {
    const card = document.querySelector('.welcome-card');
    if (!card || document.getElementById('welcome-kbd-footer')) return;
    const footer = document.createElement('div');
    footer.id = 'welcome-kbd-footer';
    footer.className = 'kbd-hint';
    footer.style.cssText =
      'width:100%;height:auto;padding:4px 0 0;background:none;border:none;font-family:inherit;font-size:11px;justify-content:center;gap:10px;';
    footer.innerHTML =
      '<span>Press <b>/</b> to search</span><span>•</span><span><b>G</b> Parking Near Me</span><span>•</span><span><b>?</b> Shortcuts</span>';
    card.appendChild(footer);
  });

  UIPolish.register('welcomeFocusHandoff', () => {
    const openBtn = document.getElementById('btn-open-welcome');
    const wInput = document.getElementById('welcome-search-input');
    if (!openBtn || !(wInput instanceof HTMLInputElement)) return;
    openBtn.addEventListener('click', () => {
      setTimeout(() => wInput.focus(), 160);
    });
  });

  UIPolish.register('welcomeChipsAriaSync', () => {
    const row = document.getElementById('welcome-mode-row');
    if (!row) return;
    const sync = (): void => {
      row.querySelectorAll('.chip-btn').forEach((b) => {
        b.setAttribute('aria-pressed', b.classList.contains('active') ? 'true' : 'false');
      });
    };
    row.addEventListener('click', () => setTimeout(sync, 20));
    sync();
  });

  UIPolish.register('exploreChipsAriaSync', () => {
    const row = document.getElementById('explore-filter-chips');
    if (!row) return;
    const sync = (): void => {
      row.querySelectorAll('.chip-btn').forEach((b) => {
        b.setAttribute('aria-pressed', b.classList.contains('active') ? 'true' : 'false');
      });
    };
    row.addEventListener('click', () => setTimeout(sync, 20));
    sync();
  });

  UIPolish.register('recordEnterQueries', () => {
    ['search-input', 'welcome-search-input'].forEach((id) => {
      const inp = document.getElementById(id);
      if (!(inp instanceof HTMLInputElement)) return;
      inp.addEventListener('keydown', (e: KeyboardEvent) => {
        if (e.key === 'Enter' && inp.value.trim().length >= 2 && win.__openparkRecent) {
          win.__openparkRecent.save(inp.value.trim());
        }
      });
    });
  });

  UIPolish.register('ariaLiveAnnouncer', () => {
    const region = document.createElement('div');
    region.id = 'ui-sr-announcer';
    region.setAttribute('aria-live', 'polite');
    region.style.cssText =
      'position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0,0,0,0);white-space:nowrap;';
    document.body.appendChild(region);
    win.__announceUI = (msg: string): void => {
      region.textContent = msg;
    };

    const aiSummary = document.getElementById('ai-scan-summary-text');
    if (aiSummary) {
      new MutationObserver(() => {
        if (win.__announceUI) win.__announceUI(aiSummary.textContent || '');
      }).observe(aiSummary, { childList: true, characterData: true, subtree: true });
    }
  });

  UIPolish.register('aiFilterStripUI', () => {
    const banner = document.getElementById('ai-scan-banner');
    const resultsEl = document.getElementById('ai-scan-results');
    if (!banner || !resultsEl || document.getElementById('ai-filter-row')) return;

    const filterRow = document.createElement('div');
    filterRow.id = 'ai-filter-row';
    filterRow.className = 'ai-filter-row';
    filterRow.style.display = 'none';
    filterRow.innerHTML = `
      <button type="button" class="ai-filter-pill active" data-ai-cat="all">All</button>
      <button type="button" class="ai-filter-pill" data-ai-cat="empty_ground">
        <span class="status-indicator-dot" style="background:#10b981; width:6px; height:6px; border-radius:50%; display:inline-block; margin-right:4px;"></span>
        <span>Empty Grounds</span>
      </button>
      <button type="button" class="ai-filter-pill" data-ai-cat="mall_parking">
        <svg class="svg-icon-xs" viewBox="0 0 24 24" style="margin-right:4px;"><path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z"/><line x1="3" y1="6" x2="21" y2="6"/><path d="M16 10a4 4 0 0 1-8 0"/></svg>
        <span>Malls</span>
      </button>
      <button type="button" class="ai-filter-pill" data-ai-cat="legal_bay">
        <svg class="svg-icon-xs" viewBox="0 0 24 24" style="margin-right:4px;"><rect x="3" y="3" width="18" height="18" rx="4"/><path d="M9 17V7h4a3 3 0 0 1 0 6H9"/></svg>
        <span>Legal Bays</span>
      </button>
    `;
    banner.insertAdjacentElement('afterend', filterRow);
  });

  UIPolish.register('aiFilterCardsLogic', (up) => {
    const filterRow = document.getElementById('ai-filter-row');
    const banner = document.getElementById('ai-scan-banner');
    const resultsEl = document.getElementById('ai-scan-results');
    if (!filterRow || !banner || !resultsEl) return;

    win.__aiActiveCat = 'all';
    const applyFilter = (): void => {
      const ctx = up.getCtx();
      const spots = (ctx.AIScannerEngine && ctx.AIScannerEngine.results) || [];
      const hasData = spots.length > 0 && banner.style.display !== 'none';
      filterRow.style.display = hasData ? 'flex' : 'none';

      const counts: Record<string, number> = {
        all: spots.length,
        empty_ground: 0,
        mall_parking: 0,
        legal_bay: 0,
      };
      spots.forEach((s) => {
        const cur = counts[s.category];
        if (cur !== undefined) counts[s.category] = cur + 1;
      });

      filterRow.querySelectorAll('.ai-filter-pill').forEach((btn) => {
        const cat = btn.getAttribute('data-ai-cat') || 'all';
        const labelBase =
          cat === 'all'
            ? 'All'
            : cat === 'empty_ground'
              ? 'Grounds'
              : cat === 'mall_parking'
                ? 'Malls'
                : 'Bays';
        btn.textContent = `${labelBase} (${counts[cat] ?? 0})`;
        btn.classList.toggle('active', cat === win.__aiActiveCat);
      });

      const cards = Array.from(resultsEl.querySelectorAll<HTMLElement>('.lot-card'));
      cards.forEach((card, idx) => {
        const spot = spots[idx];
        if (!spot) return;
        card.dataset.aiCategory = spot.category;
        const show = win.__aiActiveCat === 'all' || spot.category === win.__aiActiveCat;
        card.style.display = show ? '' : 'none';
      });
    };

    filterRow.addEventListener('click', (e: MouseEvent) => {
      const target = e.target as Element | null;
      const btn = target?.closest('.ai-filter-pill');
      if (!btn) return;
      win.__aiActiveCat = btn.getAttribute('data-ai-cat') || 'all';
      applyFilter();
      window.dispatchEvent(
        new CustomEvent('openpark:ai-filter-changed', { detail: win.__aiActiveCat })
      );
    });

    new MutationObserver(applyFilter).observe(resultsEl, { childList: true });
    new MutationObserver(applyFilter).observe(banner, {
      attributes: true,
      attributeFilter: ['style'],
    });
  });

  UIPolish.register('aiMapPolygonFilterSync', (up) => {
    window.addEventListener('openpark:ai-filter-changed', (e: Event) => {
      const detail = (e as CustomEvent<string | undefined>).detail;
      const cat = detail || 'all';
      const ctx = up.getCtx();
      const map = ctx.MapEngine && ctx.MapEngine.map;
      if (!map) return;
      const expr = cat === 'all' ? null : ['==', ['get', 'category'], cat];
      ['ai-scan-fill', 'ai-scan-outline'].forEach((layerId) => {
        if (map.getLayer(layerId)) map.setFilter(layerId, expr);
      });
    });
  });

  UIPolish.register('aiScanSkeletonLoader', () => {
    const labelEl = document.getElementById('btn-ai-scan-label');
    const resultsEl = document.getElementById('ai-scan-results');
    if (!labelEl || !resultsEl) return;

    new MutationObserver(() => {
      const txt = (labelEl.textContent || '').toLowerCase();
      if (
        (txt.includes('reading map') || txt.includes('finding') || txt.includes('scanning')) &&
        !resultsEl.querySelector('.lot-card')
      ) {
        resultsEl.style.display = 'flex';
        resultsEl.innerHTML = [1, 2, 3]
          .map(
            () => `
          <div class="ui-skeleton-card" aria-hidden="true">
            <div class="ui-skeleton-line" style="width: 68%;"></div>
            <div class="ui-skeleton-line" style="width: 44%; height: 8px;"></div>
          </div>
        `
          )
          .join('');
      }
    }).observe(labelEl, { childList: true, characterData: true, subtree: true });
  });

  UIPolish.register('mapLegendPill', () => {
    if (document.getElementById('map-legend-pill')) return;
    const legend = document.createElement('div');
    legend.id = 'map-legend-pill';
    legend.className = 'apple-glass map-legend-pill';
    legend.setAttribute('role', 'region');
    legend.setAttribute('aria-label', 'Parking polygon legend');
    legend.innerHTML = `
      <span data-legend-cat="empty_ground" style="cursor:pointer;" title="Filter Empty Grounds"><span class="legend-dot" style="background:#ff9500;"></span>Empty Ground</span>
      <span data-legend-cat="mall_parking" style="cursor:pointer;" title="Filter Mall Plazas"><span class="legend-dot" style="background:#0071e3;"></span>Mall Lot</span>
      <span data-legend-cat="legal_bay" style="cursor:pointer;" title="Filter Legal Bays"><span class="legend-dot" style="background:#34c759;"></span>Legal Bay</span>
    `;
    document.body.appendChild(legend);
  });

  UIPolish.register('mapLegendClickFilter', () => {
    const legend = document.getElementById('map-legend-pill');
    if (!legend) return;
    legend.addEventListener('click', (e: MouseEvent) => {
      const target = e.target as Element | null;
      const item = target?.closest('[data-legend-cat]');
      const filterRow = document.getElementById('ai-filter-row');
      if (!item || !filterRow) return;
      const cat = item.getAttribute('data-legend-cat');
      const targetBtn = filterRow.querySelector<HTMLElement>(
        `[data-ai-cat="${win.__aiActiveCat === cat ? 'all' : cat}"]`
      );
      if (targetBtn) targetBtn.click();
    });
  });

  UIPolish.register('aiPolygonHoverTooltip', (up) => {
    const tip = document.createElement('div');
    tip.id = 'ai-map-tooltip';
    tip.className = 'ai-map-tooltip';
    document.body.appendChild(tip);

    const bindMapHover = (): boolean => {
      const ctx = up.getCtx();
      const map = ctx.MapEngine && ctx.MapEngine.map;
      if (!map) return false;
      map.on('mousemove', 'ai-scan-fill', (e: MapMouseEventLike) => {
        const f = e.features && e.features[0];
        if (!f) return;
        const p = f.properties || {};
        map.getCanvas().style.cursor = 'pointer';
        const name = UIPolish.escapeHtml(p.name || 'Discovered Space');
        const score = UIPolish.escapeHtml(p.ai_score || 85);
        const bays = UIPolish.escapeHtml(p.estimated_spots || 20);
        tip.innerHTML = `
          <div style="font-weight:700;margin-bottom:2px;">${name}</div>
          <div style="color:var(--text-secondary);">AI Fit <strong>${score}%</strong> &bull; ~${bays} bays</div>
        `;
        tip.style.left = `${e.point.x}px`;
        tip.style.top = `${e.point.y}px`;
        tip.classList.add('visible');
      });
      map.on('mouseleave', 'ai-scan-fill', () => {
        map.getCanvas().style.cursor = '';
        tip.classList.remove('visible');
      });
      map.on('movestart', () => tip.classList.remove('visible'));
      return true;
    };

    if (!bindMapHover()) {
      const t = setInterval(() => {
        if (bindMapHover()) clearInterval(t);
      }, 400);
    }
  });

  UIPolish.register('favoritesStore', () => {
    const FAV_KEY = 'openpark_favorite_lots_v1';
    win.__openparkFavs = {
      getSet(): Set<string> {
        try {
          const parsed = JSON.parse(localStorage.getItem(FAV_KEY) || '[]') as unknown;
          return new Set(Array.isArray(parsed) ? parsed.map(String) : []);
        } catch {
          return new Set();
        }
      },
      has(id: string | number): boolean {
        return this.getSet().has(String(id));
      },
      toggle(id: string | number): boolean {
        const s = this.getSet();
        const key = String(id);
        if (s.has(key)) s.delete(key);
        else s.add(key);
        try {
          localStorage.setItem(FAV_KEY, JSON.stringify(Array.from(s)));
        } catch {
          // Ignore quota errors
        }
        window.dispatchEvent(new CustomEvent('openpark:favs-updated'));
        return s.has(key);
      },
    };
  });

  UIPolish.register('exploreSortBarUI', () => {
    const viewExplore = document.getElementById('view-explore');
    if (!viewExplore || document.getElementById('explore-sort-bar')) return;

    const bar = document.createElement('div');
    bar.id = 'explore-sort-bar';
    bar.className = 'explore-sort-bar';
    bar.setAttribute('role', 'group');
    bar.setAttribute('aria-label', 'Sort parking lots');
    bar.innerHTML = `
      <span class="explore-sort-label">Sort:</span>
      <button type="button" class="explore-sort-chip active" data-sort="distance">Nearest</button>
      <button type="button" class="explore-sort-chip" data-sort="spots">Most Free</button>
      <button type="button" class="explore-sort-chip" data-sort="price">Lowest Price</button>
      <button type="button" class="explore-sort-chip" data-sort="saved">⭐ Saved</button>
    `;
    viewExplore.insertAdjacentElement('beforebegin', bar);
    win.__exploreSortMode = 'distance';
  });

  UIPolish.register('exploreSortLogic', (up) => {
    const bar = document.getElementById('explore-sort-bar');
    const viewExplore = document.getElementById('view-explore');
    if (!bar || !viewExplore) return;

    const parseCardMetrics = (
      card: HTMLElement
    ): { dist: number; spots: number; price: number; title: string } => {
      const distText = (card.querySelector('.lot-dist')?.textContent || '999').split('km')[0] ?? '999';
      const spotsText = card.querySelector('.status-pill strong')?.textContent || '0';
      const priceText = (card.querySelector('.lot-price')?.textContent || '999').replace(
        /[^0-9]/g,
        ''
      );
      const title = (card.querySelector('.lot-title')?.textContent || '').trim();
      return {
        dist: parseFloat(distText) || 999,
        spots: parseInt(spotsText, 10) || 0,
        price: parseInt(priceText, 10) || 999,
        title,
      };
    };

    const applySortAndFavs = (): void => {
      exploreObs.disconnect();
      try {
        const mode = win.__exploreSortMode || 'distance';
        const cards = Array.from(viewExplore.querySelectorAll<HTMLElement>('.lot-card'));
        if (!cards.length) return;

        const ctx = up.getCtx();
        const lots = (ctx.STATE && ctx.STATE.lots) || [];
        cards.forEach((card) => {
          const title = (card.querySelector('.lot-title')?.textContent || '').trim();
          const matched = lots.find((l) => l.name === title);
          if (matched) card.dataset.lotId = String(matched.id);
        });

        cards.sort((a, b) => {
          const ma = parseCardMetrics(a);
          const mb = parseCardMetrics(b);
          if (mode === 'spots') return mb.spots - ma.spots;
          if (mode === 'price') return ma.price - mb.price;
          return ma.dist - mb.dist;
        });
        cards.forEach((c) => {
          const isFav =
            win.__openparkFavs && c.dataset.lotId ? win.__openparkFavs.has(c.dataset.lotId) : false;
          c.style.display = mode === 'saved' && !isFav ? 'none' : '';
          viewExplore.appendChild(c);
        });

        let emptySaved = document.getElementById('saved-empty-msg');
        if (mode === 'saved' && cards.every((c) => c.style.display === 'none')) {
          if (!emptySaved) {
            emptySaved = document.createElement('div');
            emptySaved.id = 'saved-empty-msg';
            emptySaved.style.cssText =
              'text-align:center;padding:28px 12px;color:var(--text-secondary);font-size:13px;';
            emptySaved.innerHTML =
              '⭐ No saved parking lots yet.<br><span style="font-size:11.5px;">Tap the star on any lot card to bookmark it.</span>';
            viewExplore.appendChild(emptySaved);
          }
        } else if (emptySaved) {
          emptySaved.remove();
        }
      } finally {
        exploreObs.observe(viewExplore, { childList: true });
      }
    };

    const exploreObs = new MutationObserver(() => applySortAndFavs());

    bar.addEventListener('click', (e: MouseEvent) => {
      const target = e.target as Element | null;
      const chip = target?.closest('.explore-sort-chip');
      if (!chip) return;
      bar.querySelectorAll('.explore-sort-chip').forEach((c) => c.classList.remove('active'));
      chip.classList.add('active');
      win.__exploreSortMode = chip.getAttribute('data-sort') || 'distance';
      applySortAndFavs();
    });

    exploreObs.observe(viewExplore, { childList: true });
    window.addEventListener('openpark:favs-updated', applySortAndFavs);
  });

  UIPolish.register('lotCardBookmarkButtons', (up) => {
    const viewExplore = document.getElementById('view-explore');
    if (!viewExplore) return;

    const starSvg = (isSaved: boolean): string =>
      `<svg width="14" height="14" viewBox="0 0 24 24" fill="${isSaved ? '#f59e0b' : 'none'}" stroke="${isSaved ? '#f59e0b' : 'currentColor'}" stroke-width="2" style="display:block;"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>`;

    const decorateCards = (): void => {
      const ctx = up.getCtx();
      const lots = (ctx.STATE && ctx.STATE.lots) || [];
      viewExplore.querySelectorAll<HTMLElement>('.lot-card').forEach((card) => {
        const hdr = card.querySelector('.lot-card-header');
        if (!hdr || hdr.querySelector('.fav-toggle-btn')) return;
        const title = (card.querySelector('.lot-title')?.textContent || '').trim();
        const lot = lots.find((l) => l.name === title);
        const lotId = lot ? lot.id : title;
        card.dataset.lotId = String(lotId);

        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'fav-toggle-btn';
        const saved = win.__openparkFavs ? win.__openparkFavs.has(lotId) : false;
        btn.classList.toggle('is-saved', saved);
        btn.innerHTML = starSvg(saved);
        btn.title = saved ? 'Remove from Saved Lots' : 'Bookmark Parking Lot';
        btn.setAttribute('aria-label', btn.title);
        btn.addEventListener('click', (e: MouseEvent) => {
          e.stopPropagation();
          if (!win.__openparkFavs) return;
          const nowSaved = win.__openparkFavs.toggle(lotId);
          btn.classList.toggle('is-saved', nowSaved);
          btn.innerHTML = starSvg(nowSaved);
          up.toast(nowSaved ? `Saved ${title}` : `Removed ${title}`, 'info', 1600);
        });
        hdr.appendChild(btn);
      });
    };

    new MutationObserver(decorateCards).observe(viewExplore, { childList: true });
    window.addEventListener('openpark:favs-updated', () => {
      viewExplore.querySelectorAll<HTMLElement>('.lot-card').forEach((card) => {
        const btn = card.querySelector('.fav-toggle-btn');
        if (!btn || !card.dataset.lotId || !win.__openparkFavs) return;
        const saved = win.__openparkFavs.has(card.dataset.lotId);
        btn.classList.toggle('is-saved', saved);
        btn.innerHTML = starSvg(saved);
      });
    });
    decorateCards();
  });

  UIPolish.register('selectedLotCardHighlight', () => {
    const viewExplore = document.getElementById('view-explore');
    if (!viewExplore) return;
    viewExplore.addEventListener('click', (e: MouseEvent) => {
      const target = e.target as Element | null;
      const card = target?.closest('.lot-card');
      if (!card) return;
      viewExplore
        .querySelectorAll('.lot-card.is-selected')
        .forEach((c) => c.classList.remove('is-selected'));
      card.classList.add('is-selected');
    });
  });

  UIPolish.register('sidebarBackToTop', () => {
    const scroller = document.querySelector<HTMLElement>('.sidebar-views');
    if (!scroller || document.getElementById('btn-sidebar-top')) return;
    const btn = document.createElement('button');
    btn.id = 'btn-sidebar-top';
    btn.type = 'button';
    btn.className = 'sidebar-scroll-top pressable';
    btn.innerHTML = '↑ Top';
    btn.setAttribute('aria-label', 'Scroll back to top of results');
    scroller.appendChild(btn);

    scroller.addEventListener(
      'scroll',
      () => {
        btn.classList.toggle('visible', scroller.scrollTop > 220);
      },
      { passive: true }
    );
    btn.addEventListener('click', () => {
      scroller.scrollTo({ top: 0, behavior: 'smooth' });
    });
  });

  UIPolish.register('exploreTabBadgeCount', (up) => {
    const tabExplore = document.getElementById('tab-explore');
    const aiList = document.getElementById('ai-scan-results');
    const lotsCountEl = document.getElementById('total-lots-count');
    if (!tabExplore) return;

    const updateTabLabel = (): void => {
      const ctx = up.getCtx();
      const aiCount =
        ctx.AIScannerEngine && Array.isArray(ctx.AIScannerEngine.results)
          ? ctx.AIScannerEngine.results.length
          : 0;
      const lotCount = lotsCountEl ? parseInt(lotsCountEl.textContent || '0', 10) : 0;
      const label =
        aiCount > 0 ? `Explore (${aiCount})` : lotCount > 0 ? `Explore (${lotCount})` : 'Explore';
      const span = tabExplore.querySelector('span');
      if (span) {
        span.textContent = label;
      } else {
        tabExplore.innerHTML = `
          <svg class="svg-icon-xs" viewBox="0 0 24 24"><circle cx="12" cy="12" r="10"/><polygon points="16.24 7.76 14.12 14.12 7.76 16.24 9.88 9.88 16.24 7.76"/></svg>
          <span>${label}</span>
        `;
      }
    };

    if (aiList) new MutationObserver(updateTabLabel).observe(aiList, { childList: true });
    if (lotsCountEl) {
      new MutationObserver(updateTabLabel).observe(lotsCountEl, {
        childList: true,
        characterData: true,
        subtree: true,
      });
    }
  });

  UIPolish.register('aiCardQuickLinks', (up) => {
    const resultsEl = document.getElementById('ai-scan-results');
    if (!resultsEl) return;

    const enhanceAiCards = (): void => {
      const ctx = up.getCtx();
      const spots = (ctx.AIScannerEngine && ctx.AIScannerEngine.results) || [];
      resultsEl.querySelectorAll<HTMLElement>('.lot-card').forEach((card, idx) => {
        const spot = spots[idx];
        if (!spot || card.querySelector('.ai-card-actions')) return;
        const bar = document.createElement('div');
        bar.className = 'ai-card-actions';
        bar.style.cssText = 'display:flex;gap:6px;margin-top:6px;flex-wrap:wrap;';
        const verifyHtml =
          spot.category === 'empty_ground'
            ? `
          <button type="button" class="recent-search-chip" data-verify-verdict="open" title="Confirm ground is open & parkable">
            <svg class="svg-icon-xs" viewBox="0 0 24 24" style="color:#10b981;"><polyline points="20 6 9 17 4 12"/></svg>
            <span>Parkable</span>
          </button>
          <button type="button" class="recent-search-chip" data-verify-verdict="blocked" title="Report ground gated or blocked">
            <svg class="svg-icon-xs" viewBox="0 0 24 24" style="color:#ef4444;"><circle cx="12" cy="12" r="10"/><line x1="4.93" y1="4.93" x2="19.07" y2="19.07"/></svg>
            <span>Blocked</span>
          </button>
        `
            : '';
        bar.innerHTML = `
          <a href="https://maps.google.com/?q=${spot.lat},${spot.lon}" target="_blank" rel="noopener" class="recent-search-chip" style="text-decoration:none;">
            <svg class="svg-icon-xs" viewBox="0 0 24 24"><polygon points="3 11 22 2 13 21 11 13 3 11"/></svg>
            <span>Maps</span>
          </a>
          <button type="button" class="recent-search-chip" data-copy-coord="${spot.lat.toFixed(5)}, ${spot.lon.toFixed(5)}">
            <svg class="svg-icon-xs" viewBox="0 0 24 24"><rect x="9" y="9" width="13" height="13" rx="2" ry="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/></svg>
            <span>Copy GPS</span>
          </button>
          ${verifyHtml}
        `;
        bar.addEventListener('click', (e: MouseEvent) => {
          e.stopPropagation();
          const target = e.target as Element | null;
          const cp = target?.closest('[data-copy-coord]');
          if (cp) {
            up.copyText(cp.getAttribute('data-copy-coord'), `Copied ${spot.name} GPS`);
            return;
          }
          const vb = target?.closest('[data-verify-verdict]');
          if (vb) {
            const verdict = vb.getAttribute('data-verify-verdict');
            fetch('/api/ai/verify-pocket', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({
                pocket_id: spot.id,
                name: spot.name,
                lat: spot.lat,
                lon: spot.lon,
                verdict,
              }),
            })
              .then(() => {
                if (verdict === 'blocked') card.style.opacity = '0.45';
                up.toast(
                  verdict === 'open'
                    ? `Verified ${spot.name} as parkable`
                    : `Reported ${spot.name} blocked — hidden in future scans`,
                  'success',
                  2400
                );
              })
              .catch(() => {});
          }
        });
        card.appendChild(bar);
      });
    };

    new MutationObserver(enhanceAiCards).observe(resultsEl, { childList: true });
  });

  UIPolish.register('hudAiScanCounterBadge', (up) => {
    const hudBtn = document.getElementById('btn-hud-ai-scan');
    const resultsEl = document.getElementById('ai-scan-results');
    if (!hudBtn || !resultsEl) return;

    hudBtn.style.position = 'relative';
    const dot = document.createElement('span');
    dot.id = 'hud-ai-count-badge';
    dot.style.cssText =
      'position:absolute;top:-4px;right:-4px;min-width:16px;height:16px;padding:0 4px;border-radius:999px;background:#ff9500;color:#fff;font-size:9.5px;font-weight:800;display:none;align-items:center;justify-content:center;box-shadow:0 2px 6px rgba(0,0,0,0.25);';
    hudBtn.appendChild(dot);

    new MutationObserver(() => {
      const ctx = up.getCtx();
      const count =
        ctx.AIScannerEngine && ctx.AIScannerEngine.results ? ctx.AIScannerEngine.results.length : 0;
      dot.style.display = count > 0 ? 'inline-flex' : 'none';
      dot.textContent = count > 99 ? '99+' : String(count);
    }).observe(resultsEl, { childList: true });
  });

  UIPolish.register('aiMapPanRescanBanner', (up) => {
    const banner = document.getElementById('ai-scan-banner');
    if (!banner) return;

    const btnRescan = document.createElement('button');
    btnRescan.id = 'btn-ai-rescan-area';
    btnRescan.type = 'button';
    btnRescan.className = 'apple-glass pressable';
    btnRescan.style.cssText =
      'position:fixed;top:74px;left:50%;transform:translateX(-50%);z-index:22;padding:7px 14px;border-radius:999px;font-size:12px;font-weight:600;color:var(--apple-blue);display:none;align-items:center;gap:6px;cursor:pointer;';
    btnRescan.innerHTML =
      '<svg class="svg-icon-sm" viewBox="0 0 24 24"><polyline points="23 4 23 10 17 10"/><polyline points="1 20 1 14 7 14"/><path d="M3.51 9a9 9 0 0 1 14.85-3.36L23 10M1 14l4.64 4.36A9 9 0 0 0 20.49 15"/></svg><span>Find 5 AI Parking Spots (≤1 km)</span>';
    document.body.appendChild(btnRescan);

    let lastScanCenter: { lat: number; lng: number } | null = null;
    const haversineKm = (
      a: { lat: number; lng: number },
      b: { lat: number; lng: number }
    ): number => {
      const r = 6371;
      const dLat = ((b.lat - a.lat) * Math.PI) / 180;
      const dLon = ((b.lng - a.lng) * Math.PI) / 180;
      const x =
        Math.sin(dLat / 2) ** 2 +
        Math.cos((a.lat * Math.PI) / 180) *
          Math.cos((b.lat * Math.PI) / 180) *
          Math.sin(dLon / 2) ** 2;
      return 2 * r * Math.atan2(Math.sqrt(x), Math.sqrt(1 - x));
    };

    const bind = (): boolean => {
      const ctx = up.getCtx();
      const map = ctx.MapEngine && ctx.MapEngine.map;
      if (!map) return false;
      new MutationObserver(() => {
        if (banner.style.display !== 'none') {
          lastScanCenter = map.getCenter();
          btnRescan.style.display = 'none';
        } else {
          lastScanCenter = null;
          btnRescan.style.display = 'none';
        }
      }).observe(banner, { attributes: true, attributeFilter: ['style'] });

      map.on('moveend', () => {
        if (!lastScanCenter || banner.style.display === 'none') return;
        const welcome = document.getElementById('welcome-overlay');
        if (welcome && !welcome.classList.contains('is-hidden')) return;
        const movedKm = haversineKm(lastScanCenter, map.getCenter());
        btnRescan.style.display = movedKm >= 0.6 ? 'inline-flex' : 'none';
      });
      return true;
    };

    btnRescan.addEventListener('click', () => {
      btnRescan.style.display = 'none';
      const ctx = up.getCtx();
      if (ctx.AIScannerEngine && ctx.AIScannerEngine.scanCurrentArea) {
        ctx.AIScannerEngine.scanCurrentArea();
      }
    });

    if (!bind()) {
      const t = setInterval(() => {
        if (bind()) clearInterval(t);
      }, 450);
    }
  });

  UIPolish.register('aiClearFilterReset', (up) => {
    const clearBtn = document.getElementById('btn-ai-clear');
    if (!clearBtn) return;
    clearBtn.addEventListener('click', () => {
      win.__aiActiveCat = 'all';
      const ctx = up.getCtx();
      const map = ctx.MapEngine && ctx.MapEngine.map;
      if (map) {
        ['ai-scan-fill', 'ai-scan-outline'].forEach((id) => {
          if (map.getLayer(id)) map.setFilter(id, null);
        });
      }
      const rescan = document.getElementById('btn-ai-rescan-area');
      if (rescan) rescan.style.display = 'none';
    });
  });

  UIPolish.register('aiPolygonClickFocus', (up) => {
    const bind = (): boolean => {
      const ctx = up.getCtx();
      const map = ctx.MapEngine && ctx.MapEngine.map;
      if (!map) return false;
      map.on('click', 'ai-scan-fill', (e: MapMouseEventLike) => {
        const f = e.features && e.features[0];
        if (!f || !ctx.AIScannerEngine) return;
        const pid = f.properties && f.properties.id;
        const match = (ctx.AIScannerEngine.results || []).find((s) => s.id === pid);
        if (match && ctx.AIScannerEngine.selectDiscoveredSpot) {
          ctx.AIScannerEngine.selectDiscoveredSpot(match);
        }
      });
      return true;
    };
    if (!bind()) {
      const t = setInterval(() => {
        if (bind()) clearInterval(t);
      }, 450);
    }
  });

  UIPolish.register('refreshButtonSpinFeedback', () => {
    const btn = document.getElementById('btn-refresh-top');
    if (!btn) return;
    btn.addEventListener('click', () => {
      const icon = btn.querySelector('span') || btn;
      icon.style.display = 'inline-block';
      icon.style.transition = 'transform 450ms ease';
      icon.style.transform = 'rotate(360deg)';
      setTimeout(() => {
        icon.style.transform = '';
      }, 460);
    });
  });

  UIPolish.register('activeExploreFilterHighlight', () => {
    const chips = document.getElementById('explore-filter-chips');
    if (!chips) return;
    chips.addEventListener('click', (e: MouseEvent) => {
      const target = e.target as Element | null;
      const btn = target?.closest('.chip-btn');
      if (!btn) return;
      const sortBar = document.getElementById('explore-sort-bar');
      if (sortBar) {
        sortBar.style.opacity = btn.getAttribute('data-lot-filter') === 'all' ? '1' : '0.96';
      }
    });
  });

  UIPolish.register('savedChipCountUpdater', () => {
    const update = (): void => {
      const chip = document.querySelector('#explore-sort-bar [data-sort="saved"]');
      if (!chip || !win.__openparkFavs) return;
      const n = win.__openparkFavs.getSet().size;
      chip.innerHTML =
        n > 0
          ? `<svg class="svg-icon-xs" viewBox="0 0 24 24" fill="#f59e0b" stroke="#f59e0b" style="margin-right:4px;"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg><span>Saved (${n})</span>`
          : `<svg class="svg-icon-xs" viewBox="0 0 24 24" fill="none" stroke="currentColor" style="margin-right:4px;"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg><span>Saved</span>`;
    };
    window.addEventListener('openpark:favs-updated', update);
    update();
  });

  UIPolish.register('feeVehicleToggleUI', () => {
    const chips = document.getElementById('calc-duration-chips');
    const totalBadge = document.getElementById('calc-total-badge');
    if (!chips || !totalBadge || !totalBadge.parentElement || document.getElementById('vehicle-type-toggle'))
      return;

    const wrap = document.createElement('div');
    wrap.id = 'vehicle-type-toggle';
    wrap.className = 'vehicle-type-toggle';
    wrap.innerHTML = `
      <button type="button" class="vehicle-type-btn active" data-veh="car">
        <svg class="svg-icon-xs" viewBox="0 0 24 24" style="margin-right:4px;"><rect x="3" y="11" width="18" height="8" rx="2"/><path d="M5 11l2-6h10l2 6"/><circle cx="7" cy="16" r="1.5"/><circle cx="17" cy="16" r="1.5"/></svg>
        <span>Car</span>
      </button>
      <button type="button" class="vehicle-type-btn" data-veh="bike">
        <svg class="svg-icon-xs" viewBox="0 0 24 24" style="margin-right:4px;"><circle cx="5.5" cy="17.5" r="3.5"/><circle cx="18.5" cy="17.5" r="3.5"/><path d="M15 6h-3l-3 6.5h7.5L14 6z"/><path d="M12 17.5h2.5l2-6"/></svg>
        <span>Bike</span>
      </button>
    `;
    totalBadge.parentElement.insertBefore(wrap, totalBadge);
    win.__calcVehicle = 'car';
  });

  UIPolish.register('feeEstimatorDynamicCalc', () => {
    const chips = document.getElementById('calc-duration-chips');
    const totalBadge = document.getElementById('calc-total-badge');
    const toggle = document.getElementById('vehicle-type-toggle');
    const carEl = document.getElementById('dt-price-car');
    const bikeEl = document.getElementById('dt-price-bike');
    if (!chips || !totalBadge || !carEl || !bikeEl) return;

    const parseRate = (el: HTMLElement): number => {
      const m = (el.textContent || '').match(/(\d+)/);
      return m && m[1] ? parseInt(m[1], 10) : 0;
    };

    const recalc = (): void => {
      const activeChip =
        chips.querySelector('.chip-btn.active') || chips.querySelector('[data-hours="2"]');
      const hrs = activeChip ? parseInt(activeChip.getAttribute('data-hours') || '2', 10) : 2;
      const rate = win.__calcVehicle === 'bike' ? parseRate(bikeEl) : parseRate(carEl);
      const total = hrs === 24 ? Math.round(rate * 12) : rate * hrs;
      totalBadge.textContent = rate > 0 ? `Est: ₹${total}` : 'Free';
    };

    if (toggle) {
      toggle.addEventListener('click', (e: MouseEvent) => {
        const target = e.target as Element | null;
        const btn = target?.closest('.vehicle-type-btn');
        if (!btn) return;
        toggle.querySelectorAll('.vehicle-type-btn').forEach((b) => b.classList.remove('active'));
        btn.classList.add('active');
        win.__calcVehicle = btn.getAttribute('data-veh') || 'car';
        recalc();
      });
    }

    chips.addEventListener('click', (e: MouseEvent) => {
      const target = e.target as Element | null;
      const btn = target?.closest('.chip-btn[data-hours]');
      if (!btn) return;
      chips.querySelectorAll('.chip-btn').forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
      recalc();
    });

    new MutationObserver(recalc).observe(carEl, {
      childList: true,
      characterData: true,
      subtree: true,
    });
    recalc();
  });

  UIPolish.register('sparklineTooltips', () => {
    const barsEl = document.getElementById('dt-sparkline-bars');
    if (!barsEl) return;
    const hours = [
      '8 AM',
      '10 AM',
      '11 AM',
      '1 PM',
      '2 PM',
      '4 PM',
      '5 PM',
      '7 PM',
      '8 PM',
      '10 PM',
      '11 PM',
      'Midnight',
    ];

    const attachTitles = (): void => {
      const bars = Array.from(barsEl.children).filter(
        (el): el is HTMLElement => el instanceof HTMLElement
      );
      bars.forEach((bar, idx) => {
        if (bar.dataset.tipBound) return;
        bar.dataset.tipBound = '1';
        const pct = parseInt(bar.style.height || '50', 10);
        const label = hours[idx] || `${8 + idx}:00`;
        bar.title = `${label}: ~${pct}% typical occupancy`;
      });
    };
    new MutationObserver(attachTitles).observe(barsEl, { childList: true });
    attachTitles();
  });

  UIPolish.register('detailBookmarkButton', (up) => {
    const statusPill = document.getElementById('dt-status-pill');
    const dtName = document.getElementById('dt-name');
    if (!statusPill || !statusPill.parentElement || !dtName || document.getElementById('dt-fav-btn'))
      return;

    const starSvg = (isSaved: boolean): string =>
      `<svg width="14" height="14" viewBox="0 0 24 24" fill="${isSaved ? '#f59e0b' : 'none'}" stroke="${isSaved ? '#f59e0b' : 'currentColor'}" stroke-width="2" style="display:block;"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>`;

    const btn = document.createElement('button');
    btn.id = 'dt-fav-btn';
    btn.type = 'button';
    btn.className = 'fav-toggle-btn';
    statusPill.parentElement.insertBefore(btn, statusPill);

    const syncState = (): void => {
      const ctx = up.getCtx();
      const lot = ctx.STATE && ctx.STATE.selectedLot;
      const lotId = lot ? lot.id : (dtName.textContent || '').trim();
      const saved = Boolean(win.__openparkFavs && win.__openparkFavs.has(lotId));
      btn.classList.toggle('is-saved', saved);
      btn.innerHTML = starSvg(saved);
      btn.title = saved ? 'Remove from Saved Lots' : 'Save this Lot';
    };

    btn.addEventListener('click', () => {
      const ctx = up.getCtx();
      const lot = ctx.STATE && ctx.STATE.selectedLot;
      const lotId = lot ? lot.id : (dtName.textContent || '').trim();
      if (win.__openparkFavs) {
        const nowSaved = win.__openparkFavs.toggle(lotId);
        up.toast(nowSaved ? `Saved ${dtName.textContent}` : `Removed ${dtName.textContent}`, 'info', 1600);
        syncState();
      }
    });

    new MutationObserver(syncState).observe(dtName, {
      childList: true,
      characterData: true,
      subtree: true,
    });
    window.addEventListener('openpark:favs-updated', syncState);
    syncState();
  });

  UIPolish.register('detailQuickAddressActions', (up) => {
    const addrEl = document.getElementById('dt-address');
    if (!addrEl || document.getElementById('dt-quick-actions')) return;

    const row = document.createElement('div');
    row.id = 'dt-quick-actions';
    row.style.cssText = 'display:flex;gap:6px;margin:4px 0 8px;flex-wrap:wrap;';
    row.innerHTML = `
      <button type="button" class="recent-search-chip" id="dt-btn-copy-addr">
        <svg class="svg-icon-xs" viewBox="0 0 24 24" style="margin-right:4px;"><rect x="9" y="9" width="13" height="13" rx="2" ry="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/></svg>
        <span>Copy Address</span>
      </button>
      <a href="#" target="_blank" rel="noopener" class="recent-search-chip" id="dt-btn-ext-maps" style="text-decoration:none;">
        <svg class="svg-icon-xs" viewBox="0 0 24 24" style="margin-right:4px;"><polygon points="3 11 22 2 13 21 11 13 3 11"/></svg>
        <span>Open in Maps</span>
      </a>
    `;
    addrEl.insertAdjacentElement('afterend', row);

    const syncMapsHref = (): void => {
      const ctx = up.getCtx();
      const lot = ctx.STATE && ctx.STATE.selectedLot;
      const a = document.getElementById('dt-btn-ext-maps');
      if (a instanceof HTMLAnchorElement && lot) {
        a.href = `https://maps.google.com/?q=${lot.lat},${lot.lon}`;
      }
    };

    const copyBtn = document.getElementById('dt-btn-copy-addr');
    if (copyBtn) {
      copyBtn.addEventListener('click', () => {
        up.copyText((addrEl.textContent || '').trim(), 'Address copied');
      });
    }
    new MutationObserver(syncMapsHref).observe(addrEl, {
      childList: true,
      characterData: true,
      subtree: true,
    });
  });

  UIPolish.register('holdSpotCountdownTimer', () => {
    const holdBtn = document.getElementById('btn-hold-spot');
    const holdText = document.getElementById('btn-hold-spot-text');
    if (!holdBtn || !holdText) return;

    let timer: ReturnType<typeof setInterval> | null = null;
    let remainingSec = 0;

    holdBtn.addEventListener('click', () => {
      setTimeout(() => {
        if ((holdText.textContent || '').toLowerCase().includes('held') || remainingSec === 0) {
          remainingSec = 15 * 60;
          if (timer !== null) clearInterval(timer);
          timer = setInterval(() => {
            remainingSec--;
            if (remainingSec <= 0) {
              if (timer !== null) clearInterval(timer);
              holdText.textContent = 'Hold Spot (15m)';
              return;
            }
            const mm = String(Math.floor(remainingSec / 60)).padStart(2, '0');
            const ss = String(remainingSec % 60).padStart(2, '0');
            holdText.textContent = `Held (${mm}:${ss})`;
          }, 1000);
        }
      }, 60);
    });
  });

  UIPolish.register('receiptCopyPassCode', (up) => {
    const codeEl = document.getElementById('rcpt-pass-code');
    if (!codeEl) return;
    codeEl.style.cursor = 'pointer';
    codeEl.title = 'Click to copy Parking Pass Code';
    codeEl.addEventListener('click', () => {
      up.copyText((codeEl.textContent || '').trim(), 'Parking Pass code copied');
    });
  });

  UIPolish.register('receiptTimestampRefresh', () => {
    const modal = document.getElementById('modal-receipt');
    const tsEl = document.getElementById('rcpt-timestamp');
    if (!modal || !tsEl) return;

    new MutationObserver(() => {
      if (modal.classList.contains('active')) {
        const now = new Date();
        tsEl.textContent = `Issued: ${now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })} • Valid Today`;
      }
    }).observe(modal, { attributes: true, attributeFilter: ['class'] });
  });

  UIPolish.register('traccarCopyDeviceId', (up) => {
    const input = document.getElementById('input-traccar-device-id');
    const saveBtn = document.getElementById('btn-save-traccar-device');
    if (!(input instanceof HTMLInputElement) || !saveBtn || document.getElementById('btn-copy-traccar-id'))
      return;

    const cpBtn = document.createElement('button');
    cpBtn.id = 'btn-copy-traccar-id';
    cpBtn.type = 'button';
    cpBtn.className = 'btn-pill-secondary';
    cpBtn.style.cssText = 'width:auto;padding:7px 10px;font-size:11.5px;';
    cpBtn.textContent = 'Copy ID';
    cpBtn.addEventListener('click', () =>
      up.copyText(input.value.trim(), 'Traccar Device ID copied')
    );
    saveBtn.insertAdjacentElement('afterend', cpBtn);
  });

  UIPolish.register('hudOverspeedWarning', () => {
    const speedEl = document.getElementById('hud-speed');
    const limitEl = document.getElementById('hud-speed-limit');
    if (!speedEl || !limitEl) return;

    const checkSpeed = (): void => {
      const spd = parseInt((speedEl.textContent || '0').replace(/[^0-9]/g, ''), 10) || 0;
      const lim = parseInt((limitEl.textContent || '50').replace(/[^0-9]/g, ''), 10) || 50;
      speedEl.classList.toggle('hud-speed-warning', spd > lim);
    };
    new MutationObserver(checkSpeed).observe(speedEl, {
      childList: true,
      characterData: true,
      subtree: true,
    });
    checkSpeed();
  });

  UIPolish.register('networkOfflineBannerWatcher', (up) => {
    const banner = document.getElementById('network-status-banner');
    if (!banner) return;
    const syncOnline = (): void => {
      if (navigator.onLine) {
        banner.style.display = 'none';
      } else {
        banner.style.display = 'flex';
        up.toast('You appear offline — showing cached local parking spaces.', 'warning', 3200);
      }
    };
    window.addEventListener('online', () => {
      syncOnline();
      up.toast('Connection restored', 'success', 2000);
    });
    window.addEventListener('offline', syncOnline);
    syncOnline();
  });

  UIPolish.register('mobileSheetHandleToggle', () => {
    const handle = document.getElementById('sheet-drag-handle');
    const sidebar = document.getElementById('sidebar');
    if (!handle || !sidebar) return;
    handle.style.cursor = 'pointer';
    handle.addEventListener('click', () => {
      if (window.innerWidth >= 900) return;
      const collapsed = sidebar.dataset.mobileCompact === '1';
      sidebar.dataset.mobileCompact = collapsed ? '0' : '1';
      sidebar.style.maxHeight = collapsed ? '' : '34vh';
    });
  });

  UIPolish.register('sidebarToggleAriaSync', () => {
    const btn = document.getElementById('btn-toggle-sidebar');
    const sidebar = document.getElementById('sidebar');
    if (!btn || !sidebar) return;
    const sync = (): void => {
      const collapsed =
        document.body.classList.contains('sidebar-collapsed') ||
        sidebar.classList.contains('is-collapsed');
      btn.setAttribute('aria-expanded', collapsed ? 'false' : 'true');
      btn.classList.toggle('is-collapsed', collapsed);
    };
    btn.addEventListener('click', () => setTimeout(sync, 25));
    window.addEventListener('openpark:sidebar-toggled', () => sync());
    document.addEventListener('keydown', (e: KeyboardEvent) => {
      const activeTag = document.activeElement?.tagName || '';
      if (
        (e.key === '[' && !['INPUT', 'TEXTAREA'].includes(activeTag)) ||
        (e.key === '\\' && (e.metaKey || e.ctrlKey))
      ) {
        e.preventDefault();
        btn.click();
      }
    });
    sync();
  });

  UIPolish.register('printPassAccessibility', () => {
    const printBtn = document.getElementById('btn-print-receipt');
    if (!printBtn) return;
    printBtn.setAttribute('aria-label', 'Print or save Digital Parking Pass as PDF');
  });

  UIPolish.register('hudShortcutsTriggerButton', () => {
    const cluster = document.querySelector('.control-cluster');
    if (!cluster || document.getElementById('btn-hud-shortcuts')) return;
    const btn = document.createElement('button');
    btn.id = 'btn-hud-shortcuts';
    btn.type = 'button';
    btn.className = 'cluster-btn pressable';
    btn.setAttribute('aria-label', 'Show keyboard shortcuts');
    btn.title = 'Keyboard Shortcuts (?)';
    btn.innerHTML = '<span style="font-size:13px;font-weight:800;">?</span>';
    btn.addEventListener('click', () => {
      document.dispatchEvent(new KeyboardEvent('keydown', { key: '?' }));
    });
    cluster.appendChild(btn);
  });

  UIPolish.register('mapStyleQuickSwitcher', (up) => {
    if (document.getElementById('map-style-switcher')) return;
    const bar = document.createElement('div');
    bar.id = 'map-style-switcher';
    bar.className = 'apple-glass map-style-switcher';
    bar.setAttribute('role', 'group');
    bar.setAttribute('aria-label', 'Switch Map Style');
    bar.innerHTML = `
      <button type="button" class="map-style-pill-btn pressable" data-map-style="google-hybrid" title="Google Maps Satellite Hybrid">
        <svg class="svg-icon-xs" viewBox="0 0 24 24" style="margin-right:4px;"><circle cx="12" cy="12" r="10"/><path d="M12 2a14.5 14.5 0 0 0 0 20M12 2a14.5 14.5 0 0 1 0 20M2 12h20"/></svg>
        <span>Satellite</span>
      </button>
      <button type="button" class="map-style-pill-btn pressable" data-map-style="google-roadmap" title="Google Maps Full Detail Retina">
        <svg class="svg-icon-xs" viewBox="0 0 24 24" style="margin-right:4px;"><polygon points="1 6 1 22 8 18 16 22 23 18 23 2 16 6 8 2 1 6"/><line x1="8" y1="2" x2="8" y2="18"/><line x1="16" y1="6" x2="16" y2="22"/></svg>
        <span>Retina Map</span>
      </button>
    `;
    document.body.appendChild(bar);

    const syncButtons = (): void => {
      const ctx = up.getCtx();
      const active =
        (ctx.STATE && ctx.STATE.config && ctx.STATE.config.activeStyle) || 'google-hybrid';
      bar.querySelectorAll('.map-style-pill-btn').forEach((btn) => {
        btn.classList.toggle('active', btn.getAttribute('data-map-style') === active);
      });
    };

    bar.addEventListener('click', (e: MouseEvent) => {
      const target = e.target as Element | null;
      const btn = target?.closest('.map-style-pill-btn');
      if (!btn) return;
      const targetStyle = btn.getAttribute('data-map-style');
      const ctx = up.getCtx();
      if (!targetStyle || !ctx.STATE || !ctx.MapEngine) return;
      if (!ctx.STATE.config) ctx.STATE.config = {};
      if (ctx.STATE.config.activeStyle === targetStyle) return;

      if (ctx.MapEngine.switchMapStyle) {
        ctx.MapEngine.switchMapStyle(targetStyle);
      } else {
        ctx.STATE.config.activeStyle = targetStyle;
        try {
          localStorage.setItem('openpark_map_style', targetStyle);
        } catch {
          // Ignore storage errors
        }
      }
      syncButtons();
      up.toast(
        targetStyle === 'google-hybrid' ? 'Satellite Hybrid active' : 'Retina Map active',
        'info',
        2000
      );
    });

    window.addEventListener('openpark:map-style-changed', syncButtons);
    syncButtons();
  });

  UIPolish.register('exploreFilterSyncWithAI', (up) => {
    const chips = document.getElementById('explore-filter-chips');
    const resultsEl = document.getElementById('ai-scan-results');
    if (!chips || !resultsEl) return;

    const applyUnifiedLotFilter = (filterVal?: string): void => {
      const ctx = up.getCtx();
      const spots = (ctx.AIScannerEngine && ctx.AIScannerEngine.results) || [];
      const f = filterVal || (ctx.STATE && ctx.STATE.activeFilter) || 'all';
      resultsEl.querySelectorAll<HTMLElement>('.lot-card').forEach((card, idx) => {
        const s = spots[idx];
        if (!s) return;
        let matches = true;
        if (f === 'budget') {
          const feeL = (s.fee || '').toLowerCase();
          const num = parseInt(feeL.replace(/[^0-9]/g, ''), 10);
          matches = feeL.includes('free') || (!Number.isNaN(num) && num <= 30);
        } else if (f === 'covered') {
          matches =
            s.category === 'mall_parking' || (s.name || '').toLowerCase().includes('garage');
        } else if (f === 'ev') {
          matches = (s.name || '').toLowerCase().includes('ev') || s.category === 'mall_parking';
        }
        const aiCat = win.__aiActiveCat || 'all';
        const aiOk = aiCat === 'all' || s.category === aiCat;
        card.style.display = matches && aiOk ? '' : 'none';
      });
    };

    window.addEventListener('openpark:explore-filter-changed', (e: Event) => {
      applyUnifiedLotFilter((e as CustomEvent<string | undefined>).detail);
    });
    chips.addEventListener('click', (e: MouseEvent) => {
      const target = e.target as Element | null;
      const b = target?.closest('[data-lot-filter]');
      if (b) {
        setTimeout(() => applyUnifiedLotFilter(b.getAttribute('data-lot-filter') ?? undefined), 25);
      }
    });
  });

  UIPolish.register('dragScrollPills', () => {
    const selectors = [
      '#welcome-mode-row',
      '.welcome-mode-row',
      '#explore-filter-chips',
      '.filter-chip-row',
      '.category-carousel-wrapper',
    ];
    selectors.forEach((sel) => {
      document.querySelectorAll<HTMLElement>(sel).forEach((el) => {
        if (el.dataset.dragScrollInit === '1') return;
        el.dataset.dragScrollInit = '1';

        let isDown = false;
        let startX = 0;
        let scrollStart = 0;
        let velX = 0;
        let lastX = 0;
        let lastTime = 0;
        let hasMoved = false;

        el.addEventListener('mousedown', (e: MouseEvent) => {
          if (e.button !== 0) return;
          isDown = true;
          hasMoved = false;
          startX = e.pageX - el.offsetLeft;
          scrollStart = el.scrollLeft;
          lastX = e.pageX;
          lastTime = performance.now();
          velX = 0;
          el.style.scrollBehavior = 'auto';
        });

        window.addEventListener('mousemove', (e: MouseEvent) => {
          if (!isDown) return;
          const x = e.pageX - el.offsetLeft;
          const walk = x - startX;
          if (Math.abs(walk) > 4) {
            hasMoved = true;
          }
          el.scrollLeft = scrollStart - walk;
          const now = performance.now();
          const dt = now - lastTime;
          if (dt > 0) {
            velX = (e.pageX - lastX) / dt;
            lastX = e.pageX;
            lastTime = now;
          }
        });

        window.addEventListener('mouseup', () => {
          if (!isDown) return;
          isDown = false;
          el.style.scrollBehavior = 'smooth';
          if (Math.abs(velX) > 0.12) {
            el.scrollBy({ left: -velX * 180, behavior: 'smooth' });
          }
        });

        el.addEventListener(
          'click',
          (e: MouseEvent) => {
            if (hasMoved) {
              e.preventDefault();
              e.stopPropagation();
              hasMoved = false;
            }
          },
          true
        );
      });
    });
  });

  if (win.__openpark) {
    UIPolish.boot();
  } else {
    window.addEventListener('openpark:ready', () => UIPolish.boot(), { once: true });
  }
})();

export function renderSpeedGaugeHUD(speedKmh: number, targetEl: HTMLElement | null): void {
  if (!targetEl) return;
  const clamped = Math.max(0, Math.min(180, Math.round(speedKmh || 0)));
  const color = clamped > 80 ? '#ef4444' : clamped > 50 ? '#f59e0b' : '#10b981';
  targetEl.innerHTML = `
    <div class="hud-speed-gauge flex items-baseline gap-1" title="Current Speed">
      <span class="text-2xl font-black tracking-tight" style="color: ${color}">${clamped}</span>
      <span class="text-[10px] font-semibold text-zinc-400 uppercase">km/h</span>
    </div>
  `;
}

export function initNetworkBeacon(onStateChange?: (isOnline: boolean) => void): void {
  function updateOnlineStatus(): void {
    const online = navigator.onLine !== false;
    document.documentElement.classList.toggle('is-offline-mode', !online);
    if (typeof onStateChange === 'function') {
      onStateChange(online);
    }
  }
  window.addEventListener('online', updateOnlineStatus);
  window.addEventListener('offline', updateOnlineStatus);
  updateOnlineStatus();
}

const _win = window as UIPolishWindow;
_win.renderSpeedGaugeHUD = renderSpeedGaugeHUD;
_win.initNetworkBeacon = initNetworkBeacon;
