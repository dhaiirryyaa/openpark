/**
 * OpenPark Fable Motion Animation Engine (TypeScript)
 * Ambient sonar radars, living pin levitation, glowing route photon orbs, and tap shockwaves.
 */

import type {
  MapLibreMapLike,
  MapLibreMarkerLike,
  OpenParkGlobalContext,
  ParkingLot,
} from '../types/openpark.ts';

declare const maplibregl: {
  Marker: new (opts: { element: HTMLElement; anchor?: string }) => MapLibreMarkerLike;
};

interface FableWindow extends Window {
  MapEngine?: OpenParkGlobalContext['MapEngine'];
  NavigationEngine?: OpenParkGlobalContext['NavigationEngine'];
  __openpark?: OpenParkGlobalContext;
  FableMotionEngine?: typeof FableMotion;
}

interface PatchedFn<T extends (...args: never[]) => unknown> {
  (...args: Parameters<T>): ReturnType<T>;
  _fablePatched?: boolean;
}

const g = window as FableWindow;

const FableMotion = {
  initialized: false,
  routeAnimFrameId: null as number | null,
  routeProgress: 0,
  routeOrbMarker: null as MapLibreMarkerLike | null,

  init(ctx: OpenParkGlobalContext): void {
    if (this.initialized) return;
    this.initialized = true;

    const mapEngine = ctx.MapEngine || g.MapEngine;
    if (!mapEngine) {
      window.addEventListener('openpark:ready', (e: Event) => {
        const custom = e as CustomEvent<OpenParkGlobalContext>;
        this.init(custom.detail || {});
      });
      return;
    }

    this.setupMapClickShockwaves(mapEngine);
    this.patchLotMarkers(mapEngine);
    this.patchDestinationMarker(mapEngine);
    this.patchVehicleMarker(mapEngine);
    this.patchRouteMotion(mapEngine, ctx.NavigationEngine || g.NavigationEngine);
  },

  setupMapClickShockwaves(mapEngine: NonNullable<OpenParkGlobalContext['MapEngine']>): void {
    const attachListener = () => {
      const m = mapEngine.map as (MapLibreMapLike & { _hasLuxuryRipple?: boolean }) | null | undefined;
      if (!m || m._hasLuxuryRipple) return;
      m._hasLuxuryRipple = true;
      m.on('click', (rawEv: unknown) => {
        const e = rawEv as { point?: { x: number; y: number } } | undefined;
        if (!e?.point) return;
        const container = m.getContainer();
        if (!container) return;

        const shockwave = document.createElement('div');
        shockwave.className = 'fable-map-shockwave';
        shockwave.style.left = `${e.point.x}px`;
        shockwave.style.top = `${e.point.y}px`;
        container.appendChild(shockwave);
        setTimeout(() => shockwave.parentNode?.removeChild(shockwave), 550);
      });
    };

    if (mapEngine.map?.loaded?.()) {
      attachListener();
    } else if (mapEngine.map) {
      mapEngine.map.once('load', attachListener);
    }
  },

  patchLotMarkers(mapEngine: NonNullable<OpenParkGlobalContext['MapEngine']>): void {
    const origRender = mapEngine.renderLotMarkers as PatchedFn<(lots: ParkingLot[]) => void> | undefined;
    if (!origRender || origRender._fablePatched) return;

    const patched: PatchedFn<(lots: ParkingLot[]) => void> = function (
      this: NonNullable<OpenParkGlobalContext['MapEngine']>,
      lots: ParkingLot[]
    ) {
      origRender.call(this, lots);
      (this.markers || []).forEach((item) => {
        const el = item?.element;
        if (!el) return;
        el.classList.add('fable-pin');
        const pulse = el.querySelector('.status-pulse');
        if (pulse && !pulse.querySelector('.fable-sonar-ring')) {
          const r1 = document.createElement('span');
          r1.className = 'fable-sonar-ring r1';
          const r2 = document.createElement('span');
          r2.className = 'fable-sonar-ring r2';
          pulse.appendChild(r1);
          pulse.appendChild(r2);
        }
      });
    };
    patched._fablePatched = true;
    mapEngine.renderLotMarkers = patched;
  },

  patchDestinationMarker(mapEngine: NonNullable<OpenParkGlobalContext['MapEngine']>): void {
    const origSetDest = mapEngine.setDestinationMarker as
      | PatchedFn<(place: { lat: number; lon: number; name?: string } | null) => void>
      | undefined;
    if (!origSetDest || origSetDest._fablePatched) return;

    const patched: PatchedFn<(place: { lat: number; lon: number; name?: string } | null) => void> = function (
      this: NonNullable<OpenParkGlobalContext['MapEngine']>,
      place: { lat: number; lon: number; name?: string } | null
    ) {
      origSetDest.call(this, place);
      const el = this.destinationMarker?.getElement?.();
      if (el && !el.querySelector('.fable-ground-aperture')) {
        el.classList.add('fable-dest-root');
        const aperture = document.createElement('div');
        aperture.className = 'fable-ground-aperture';
        aperture.innerHTML = `
          <span class="fable-ground-shadow"></span>
          <span class="fable-ground-wave w1"></span>
          <span class="fable-ground-wave w2"></span>
        `;
        el.prepend(aperture);
        const svg = el.querySelector('.destination-pin-svg');
        if (svg) svg.classList.add('fable-pin-poised');
      }
    };
    patched._fablePatched = true;
    mapEngine.setDestinationMarker = patched;
  },

  patchVehicleMarker(mapEngine: NonNullable<OpenParkGlobalContext['MapEngine']>): void {
    const origCreateVehicle = mapEngine.createVehicleMarker as PatchedFn<() => void> | undefined;
    if (!origCreateVehicle || origCreateVehicle._fablePatched) return;

    const patched: PatchedFn<() => void> = function (
      this: NonNullable<OpenParkGlobalContext['MapEngine']>
    ) {
      origCreateVehicle.call(this);
      if (this.vehicleEl && !this.vehicleEl.querySelector('.fable-vehicle-sonar')) {
        this.vehicleEl.classList.add('fable-vehicle-root');
        const sonar = document.createElement('div');
        sonar.className = 'fable-vehicle-sonar';
        sonar.innerHTML = `
          <span class="fable-v-wave w1"></span>
          <span class="fable-v-wave w2"></span>
          <div class="fable-v-radar-sweep"></div>
        `;
        this.vehicleEl.prepend(sonar);
      }
    };
    patched._fablePatched = true;
    mapEngine.createVehicleMarker = patched;
  },

  patchRouteMotion(
    mapEngine: NonNullable<OpenParkGlobalContext['MapEngine']>,
    navEngine: OpenParkGlobalContext['NavigationEngine']
  ): void {
    if (!navEngine) return;
    const origLoadRoute = navEngine.loadRoute as
      | PatchedFn<(origin: unknown, destination: unknown) => Promise<void>>
      | undefined;
    if (!origLoadRoute || origLoadRoute._fablePatched) return;

    const self = this;
    const patched: PatchedFn<(origin: unknown, destination: unknown) => Promise<void>> = async function (
      this: NonNullable<OpenParkGlobalContext['NavigationEngine']>,
      origin: unknown,
      destination: unknown
    ) {
      await origLoadRoute.call(this, origin, destination);
      if (this.routePoints && this.routePoints.length > 2 && mapEngine.map) {
        self.startRouteEnergyStream(mapEngine.map, this.routePoints);
      } else {
        self.stopRouteEnergyStream();
      }
    };
    patched._fablePatched = true;
    navEngine.loadRoute = patched;
  },

  startRouteEnergyStream(map: MapLibreMapLike, points: [number, number][]): void {
    this.stopRouteEnergyStream();
    if (!map || points.length < 2) return;
    const first = points[0];
    if (!first) return;

    const orbEl = document.createElement('div');
    orbEl.className = 'fable-route-orb';
    orbEl.innerHTML = `<span class="fable-orb-glow"></span><span class="fable-orb-core"></span>`;

    this.routeOrbMarker = new maplibregl.Marker({ element: orbEl, anchor: 'center' })
      .setLngLat(first)
      .addTo(map);

    const cumulativeDists: number[] = [0];
    for (let i = 1; i < points.length; i++) {
      const p1 = points[i - 1];
      const p2 = points[i];
      if (!p1 || !p2) continue;
      const dx = p2[0] - p1[0];
      const dy = p2[1] - p1[1];
      const prevDist = cumulativeDists[cumulativeDists.length - 1] ?? 0;
      cumulativeDists.push(prevDist + Math.hypot(dx, dy));
    }
    const totalDist = cumulativeDists[cumulativeDists.length - 1] ?? 0;
    if (totalDist <= 0) return;

    const startTime = performance.now();
    const loopDurationMs = Math.min(8000, Math.max(3200, points.length * 60));

    const animate = (now: number) => {
      const elapsed = (now - startTime) % loopDurationMs;
      const targetDist = (elapsed / loopDurationMs) * totalDist;

      let segIdx = 0;
      while (segIdx < cumulativeDists.length - 1 && (cumulativeDists[segIdx + 1] ?? 0) < targetDist) {
        segIdx++;
      }

      const segStartDist = cumulativeDists[segIdx] ?? 0;
      const segEndDist = cumulativeDists[segIdx + 1] ?? segStartDist;
      const segLen = segEndDist - segStartDist;
      const segT = segLen > 0 ? (targetDist - segStartDist) / segLen : 0;

      const p1 = points[segIdx] ?? first;
      const p2 = points[segIdx + 1] ?? p1;
      const currentLng = p1[0] + (p2[0] - p1[0]) * segT;
      const currentLat = p1[1] + (p2[1] - p1[1]) * segT;

      this.routeOrbMarker?.setLngLat([currentLng, currentLat]);
      this.routeAnimFrameId = requestAnimationFrame(animate);
    };

    this.routeAnimFrameId = requestAnimationFrame(animate);
  },

  stopRouteEnergyStream(): void {
    if (this.routeAnimFrameId !== null) {
      cancelAnimationFrame(this.routeAnimFrameId);
      this.routeAnimFrameId = null;
    }
    if (this.routeOrbMarker) {
      try {
        this.routeOrbMarker.remove();
      } catch {
        /* marker already removed */
      }
      this.routeOrbMarker = null;
    }
  },
};

g.FableMotionEngine = FableMotion;

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', () => FableMotion.init(g.__openpark || {}));
} else {
  FableMotion.init(g.__openpark || {});
}
window.addEventListener('openpark:ready', (e: Event) => {
  const custom = e as CustomEvent<OpenParkGlobalContext>;
  FableMotion.init(custom.detail || {});
});
