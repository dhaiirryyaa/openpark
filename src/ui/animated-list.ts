/**
 * AnimatedList – Pop Stagger, Gradient Fades, Hover Select & Keyboard Nav for OpenPark Sidebar.
 */

export interface AnimatedListConfig {
  animation: 'pop' | 'fade';
  theme: 'dark' | 'light';
  maxHeight: number;
  radius: number;
  gap: number;
  stagger: number;
  fadeSize: number;
  frame: boolean;
  showGradients: boolean;
  displayScrollbar: boolean;
  selectOnHover: boolean;
  enableArrowNavigation: boolean;
  loop: boolean;
  animateOnce: boolean;
  initialSelectedIndex: number;
  onItemSelect: ((card: HTMLElement, idx: number) => void) | null;
}

interface GsapLike {
  fromTo(
    targets: HTMLElement[],
    fromVars: Record<string, unknown>,
    toVars: Record<string, unknown>
  ): void;
}

interface AnimatedListGlobal extends Window {
  gsap?: GsapLike;
  OpenParkAnimatedList?: {
    AnimatedListInstance: typeof AnimatedListInstance;
    initSidebar: () => AnimatedListInstance[];
  };
}

const DEFAULT_CFG: AnimatedListConfig = {
  animation: 'pop',
  theme: 'dark',
  maxHeight: 440,
  radius: 14,
  gap: 8,
  stagger: 0.05,
  fadeSize: 56,
  frame: true,
  showGradients: true,
  displayScrollbar: true,
  selectOnHover: true,
  enableArrowNavigation: true,
  loop: false,
  animateOnce: false,
  initialSelectedIndex: -1,
  onItemSelect: null,
};

function reducedMotion(): boolean {
  return Boolean(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
}

function injectStyles(cfg: AnimatedListConfig): void {
  if (document.getElementById('rb-animated-list-styles')) return;
  const style = document.createElement('style');
  style.id = 'rb-animated-list-styles';
  style.textContent = `
    .al-frame {
      position: relative;
      width: 100%;
      border-radius: ${cfg.radius}px;
      ${cfg.frame ? 'border: 1px solid rgba(255, 255, 255, 0.14); padding: 8px; background: rgba(12, 16, 26, 0.72);' : ''}
      overflow: hidden;
    }
    html[data-theme="light"] .al-frame {
      ${cfg.frame ? 'border-color: rgba(15, 23, 42, 0.12); background: rgba(248, 250, 252, 0.85);' : ''}
    }
    .al-scroll {
      display: flex;
      flex-direction: column;
      gap: ${cfg.gap}px;
      max-height: ${cfg.maxHeight}px;
      overflow-y: auto;
      overscroll-behavior: contain;
      padding-right: 4px;
    }
    ${
      cfg.displayScrollbar
        ? `.al-scroll::-webkit-scrollbar { width: 6px; }
           .al-scroll::-webkit-scrollbar-track { background: transparent; }
           .al-scroll::-webkit-scrollbar-thumb { background: rgba(255, 255, 255, 0.22); border-radius: 99px; }
           html[data-theme="light"] .al-scroll::-webkit-scrollbar-thumb { background: rgba(15, 23, 42, 0.2); }`
        : `.al-scroll { scrollbar-width: none; } .al-scroll::-webkit-scrollbar { display: none; }`
    }
    .al-gradient-top,
    .al-gradient-bottom {
      position: absolute;
      left: 0;
      right: 0;
      height: ${cfg.fadeSize}px;
      pointer-events: none;
      z-index: 4;
      transition: opacity 0.22s ease;
      opacity: 0;
    }
    .al-gradient-top {
      top: 0;
      background: linear-gradient(to bottom, rgba(12, 16, 26, 0.96), rgba(12, 16, 26, 0));
    }
    .al-gradient-bottom {
      bottom: 0;
      background: linear-gradient(to top, rgba(12, 16, 26, 0.96), rgba(12, 16, 26, 0));
    }
    html[data-theme="light"] .al-gradient-top {
      background: linear-gradient(to bottom, rgba(248, 250, 252, 0.96), rgba(248, 250, 252, 0));
    }
    html[data-theme="light"] .al-gradient-bottom {
      background: linear-gradient(to top, rgba(248, 250, 252, 0.96), rgba(248, 250, 252, 0));
    }
    .al-scroll .lot-card {
      border-radius: ${Math.max(10, cfg.radius - 2)}px !important;
      transition: transform 0.16s ease, border-color 0.16s ease, background 0.16s ease, box-shadow 0.16s ease;
    }
    .al-scroll .lot-card.is-al-selected {
      border-color: rgba(10, 132, 255, 0.85) !important;
      box-shadow: 0 0 0 1px rgba(10, 132, 255, 0.45), 0 10px 24px rgba(0, 0, 0, 0.32) !important;
      transform: translateY(-1px);
    }
  `;
  document.head.appendChild(style);
}

export class AnimatedListInstance {
  cfg: AnimatedListConfig;
  scrollEl: HTMLElement;
  selectedIndex: number;
  frameEl: HTMLElement | null = null;
  topGrad: HTMLElement | null = null;
  bottomGrad: HTMLElement | null = null;

  constructor(scrollEl: HTMLElement, userOpts?: Partial<AnimatedListConfig>) {
    this.cfg = { ...DEFAULT_CFG, ...(userOpts || {}) };
    this.scrollEl = scrollEl;
    this.selectedIndex = this.cfg.initialSelectedIndex;
    this._wrap();
    this._bind();
    this.refresh();
  }

  private _wrap(): void {
    injectStyles(this.cfg);
    if (this.scrollEl.parentElement && this.scrollEl.parentElement.classList.contains('al-frame')) {
      this.frameEl = this.scrollEl.parentElement;
      this.topGrad = this.frameEl.querySelector('.al-gradient-top');
      this.bottomGrad = this.frameEl.querySelector('.al-gradient-bottom');
    } else if (this.scrollEl.parentElement) {
      this.frameEl = document.createElement('div');
      this.frameEl.className = 'al-frame';
      this.scrollEl.parentElement.insertBefore(this.frameEl, this.scrollEl);
      this.frameEl.appendChild(this.scrollEl);

      if (this.cfg.showGradients) {
        this.topGrad = document.createElement('div');
        this.topGrad.className = 'al-gradient-top';
        this.bottomGrad = document.createElement('div');
        this.bottomGrad.className = 'al-gradient-bottom';
        this.frameEl.appendChild(this.topGrad);
        this.frameEl.appendChild(this.bottomGrad);
      }
    }
    this.scrollEl.classList.add('al-scroll');
  }

  private _syncVisibilityFromScrollEl(): void {
    if (!this.frameEl) return;
    const isHidden = this.scrollEl.style.display === 'none';
    this.frameEl.style.display = isHidden ? 'none' : 'block';
  }

  private _updateGradients(): void {
    if (!this.cfg.showGradients || !this.topGrad || !this.bottomGrad) return;
    const { scrollTop, scrollHeight, clientHeight } = this.scrollEl;
    const topAlpha = scrollTop > 4 ? Math.min(1, scrollTop / 24) : 0;
    const bottomDist = scrollHeight - (scrollTop + clientHeight);
    const bottomAlpha = bottomDist > 4 ? Math.min(1, bottomDist / 24) : 0;
    this.topGrad.style.opacity = String(topAlpha);
    this.bottomGrad.style.opacity = String(bottomAlpha);
  }

  getItems(): HTMLElement[] {
    return Array.from(this.scrollEl.querySelectorAll<HTMLElement>(':scope > .lot-card'));
  }

  setSelected(index: number, scrollIntoView: boolean): void {
    const items = this.getItems();
    if (!items.length) {
      this.selectedIndex = -1;
      return;
    }
    if (index < 0 || index >= items.length) {
      items.forEach((el) => el.classList.remove('is-al-selected'));
      this.selectedIndex = -1;
      return;
    }
    this.selectedIndex = index;
    items.forEach((el, i) => el.classList.toggle('is-al-selected', i === index));
    const chosen = items[index];
    if (scrollIntoView && chosen) {
      chosen.scrollIntoView({ block: 'nearest', behavior: reducedMotion() ? 'auto' : 'smooth' });
    }
  }

  animatePop(): void {
    const items = this.getItems();
    if (!items.length || reducedMotion()) return;
    const g = window as AnimatedListGlobal;
    if (g.gsap) {
      g.gsap.fromTo(
        items.slice(0, 20),
        { scale: 0.92, y: 12, opacity: 0 },
        {
          scale: 1,
          y: 0,
          opacity: 1,
          duration: 0.28,
          stagger: this.cfg.stagger,
          ease: 'back.out(1.6)',
          clearProps: 'transform,opacity',
          overwrite: 'auto',
        }
      );
    }
  }

  refresh(): void {
    this._syncVisibilityFromScrollEl();
    this.setSelected(this.cfg.initialSelectedIndex, false);
    this.animatePop();
    requestAnimationFrame(() => this._updateGradients());
  }

  private _bind(): void {
    let gradRaf = 0;
    this.scrollEl.addEventListener(
      'scroll',
      () => {
        if (!gradRaf) {
          gradRaf = requestAnimationFrame(() => {
            gradRaf = 0;
            this._updateGradients();
          });
        }
      },
      { passive: true }
    );

    if (this.cfg.selectOnHover) {
      let hoverCard: HTMLElement | null = null;
      this.scrollEl.addEventListener(
        'pointerover',
        (ev: PointerEvent) => {
          const target = ev.target as HTMLElement | null;
          const card = target?.closest?.('.lot-card') as HTMLElement | null;
          if (!card || card.parentElement !== this.scrollEl || card === hoverCard) return;
          hoverCard = card;
          const idx = this.getItems().indexOf(card);
          if (idx >= 0) this.setSelected(idx, false);
        },
        { passive: true }
      );
      this.scrollEl.addEventListener('mouseleave', () => {
        hoverCard = null;
        if (this.cfg.initialSelectedIndex === -1) this.setSelected(-1, false);
      });
    }

    this.scrollEl.addEventListener('click', (ev: MouseEvent) => {
      const target = ev.target as HTMLElement | null;
      const card = target?.closest?.('.lot-card') as HTMLElement | null;
      if (!card || card.parentElement !== this.scrollEl) return;
      const idx = this.getItems().indexOf(card);
      if (idx >= 0) {
        this.setSelected(idx, false);
        if (typeof this.cfg.onItemSelect === 'function') {
          this.cfg.onItemSelect(card, idx);
        }
      }
    });

    const obs = new MutationObserver(() => {
      this._syncVisibilityFromScrollEl();
      if (!this.cfg.animateOnce) {
        this.animatePop();
      }
      requestAnimationFrame(() => this._updateGradients());
    });
    obs.observe(this.scrollEl, { childList: true, attributes: true, attributeFilter: ['style'] });

    if (this.cfg.enableArrowNavigation) {
      document.addEventListener('keydown', (ev: KeyboardEvent) => {
        if (ev.key !== 'ArrowDown' && ev.key !== 'ArrowUp' && ev.key !== 'Enter') return;
        const active = document.activeElement;
        const tag = active?.tagName ? active.tagName.toLowerCase() : '';
        if (tag === 'input' || tag === 'textarea' || tag === 'select') return;
        const welcome = document.getElementById('welcome-overlay');
        if (welcome && !welcome.classList.contains('is-hidden')) return;
        if (this.frameEl && this.frameEl.style.display === 'none') return;

        const items = this.getItems();
        if (!items.length) return;

        if (ev.key === 'ArrowDown') {
          ev.preventDefault();
          const next =
            this.selectedIndex < 0
              ? 0
              : this.cfg.loop
              ? (this.selectedIndex + 1) % items.length
              : Math.min(items.length - 1, this.selectedIndex + 1);
          this.setSelected(next, true);
        } else if (ev.key === 'ArrowUp') {
          ev.preventDefault();
          const prev =
            this.selectedIndex < 0
              ? 0
              : this.cfg.loop
              ? (this.selectedIndex - 1 + items.length) % items.length
              : Math.max(0, this.selectedIndex - 1);
          this.setSelected(prev, true);
        } else if (ev.key === 'Enter' && this.selectedIndex >= 0) {
          const item = items[this.selectedIndex];
          if (item) {
            ev.preventDefault();
            item.click();
          }
        }
      });
    }
  }
}

function initSidebarAnimatedLists(): AnimatedListInstance[] {
  const instances: AnimatedListInstance[] = [];
  (['ai-scan-results', 'view-explore'] as const).forEach((id) => {
    const el = document.getElementById(id);
    if (el) {
      instances.push(new AnimatedListInstance(el));
    }
  });
  return instances;
}

if (typeof window !== 'undefined') {
  const g = window as AnimatedListGlobal;
  g.OpenParkAnimatedList = {
    AnimatedListInstance,
    initSidebar: initSidebarAnimatedLists,
  };
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initSidebarAnimatedLists);
  } else {
    initSidebarAnimatedLists();
  }
}
