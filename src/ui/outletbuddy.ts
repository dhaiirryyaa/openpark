/**
 * OpenPark - OutletBuddy Interactive Map UI Engine (Strict TypeScript)
 * Smart Parking Facilities & Luxury Charcoal/Mint Map Controls.
 */

import type { ParkingLot, SearchedPlace, ToastTone } from '../types/openpark.ts';
import { isValidLatLon, parseCoordinatePair, toFiniteCoord } from '../geo/coords.ts';

export type BrandKey = 'smart_bay' | 'garage' | 'surface' | 'underground' | 'ev' | 'multilevel' | 'valet' | 'parking';

export interface SmartParkingHub extends ParkingLot {
  id: string;
  brand_key: BrandKey;
  address: string;
  distance_str: string;
  distance_km: number;
  status_label: string;
  hours: string;
  score: number;
  price_tier: string;
  price_car: string;
  free_spots: number;
  capacity: number;
  type: string;
  headline: string;
  bullets: string[];
}

interface OutletBuddyWindow extends Window {
  OutletBuddyEngine?: typeof OutletBuddyEngine;
  STATE?: {
    hasRealDeviceFix?: boolean;
    isManualLocation?: boolean;
    userLocation?: { lat?: number | null; lng?: number | null };
    selectedPlace?: SearchedPlace | null;
    lots?: ParkingLot[];
  };
  UIController?: {
    renderLotList?: (lots: ParkingLot[]) => void;
    switchTab?: (tab: string) => void;
  };
  MapEngine?: {
    map?: {
      getSource: (id: string) => { setData: (data: unknown) => void } | undefined;
      addSource: (id: string, spec: unknown) => void;
      getLayer: (id: string) => unknown;
      addLayer: (spec: unknown) => void;
      setPaintProperty: (layerId: string, prop: string, val: unknown) => void;
      flyTo: (opts: Record<string, unknown>) => void;
    } | null;
    highlightMarker?: (id: string | number | null) => void;
  };
  NavigationEngine?: {
    startTrip?: (lot: Partial<ParkingLot>) => void;
  };
  ParkingApp?: {
    showToast?: (msg: string, tone?: ToastTone, duration?: number) => void;
  };
}

const OUTLETBUDDY_STORES: SmartParkingHub[] = [
  {
    id: 'ob-mgroad',
    brand_key: 'smart_bay',
    name: 'MG Road & Brigade Smart Parking',
    address: 'Brigade Road, Central Hub, Bengaluru',
    lat: 12.9716,
    lon: 77.5946,
    distance_str: '0.8 km',
    distance_km: 0.8,
    status_label: 'Available • 68 open bays',
    hours: 'Open 24/7',
    score: 98,
    price_tier: '₹40/hr',
    price_car: '₹40/hr',
    free_spots: 68,
    capacity: 150,
    type: 'multilevel',
    headline: 'Multi-Level Smart Garage & EV Fast Hub',
    bullets: [
      'Ultrasonic bay sensors with digital floor guidance.',
      'Dedicated fast 60kW DC EV charging stations.',
      'Fastag and UPI automated contactless exit.',
    ],
  },
  {
    id: 'ob-garuda',
    brand_key: 'garage',
    name: 'Garuda Mall Multi-Tier Deck',
    address: 'Magrath Road, Ashok Nagar, Bengaluru',
    lat: 12.9702,
    lon: 77.6095,
    distance_str: '1.2 km',
    distance_km: 1.2,
    status_label: 'Available • 126 open bays',
    hours: 'Open 24/7',
    score: 95,
    price_tier: '₹50/hr',
    price_car: '₹50/hr',
    free_spots: 126,
    capacity: 300,
    type: 'multilevel',
    headline: 'Multi-Tier Covered Parking & Valet Concierge',
    bullets: [
      '3 subterranean levels with CCTV surveillance.',
      'Direct indoor elevator access to retail & dining.',
      'Pre-booking available via OpenPark smart app.',
    ],
  },
  {
    id: 'ob-ubcity',
    brand_key: 'garage',
    name: 'UB City Luxury Multi-Level Garage',
    address: '24 Vittal Mallya Road, Bengaluru',
    lat: 12.9719,
    lon: 77.5958,
    distance_str: '0.9 km',
    distance_km: 0.9,
    status_label: 'Available • 78 open bays',
    hours: 'Open 24/7',
    score: 99,
    price_tier: '₹60/hr',
    price_car: '₹60/hr',
    free_spots: 78,
    capacity: 250,
    type: 'multilevel',
    headline: 'Executive Undercover Parking & Supercharging Plaza',
    bullets: [
      'Premium automated guidance system with space indicators.',
      'Tesla & Type-2 EV charging bays on B1 level.',
      'Professional valet attendants and 24/7 security patrol.',
    ],
  },
  {
    id: 'ob-church',
    brand_key: 'smart_bay',
    name: 'Church Street Smart Parking Bays',
    address: 'Church Street, Shantala Nagar, Bengaluru',
    lat: 12.9748,
    lon: 77.6052,
    distance_str: '1.4 km',
    distance_km: 1.4,
    status_label: 'Available • 34 open bays',
    hours: '8:00 AM - 11:30 PM',
    score: 92,
    price_tier: '₹30/hr',
    price_car: '₹30/hr',
    free_spots: 34,
    capacity: 90,
    type: 'surface',
    headline: 'Curbside In-Ground Sensor Bays',
    bullets: [
      'In-ground IoT magnetic vehicle detection sensors.',
      'Designated bays for quick stops and pick-ups.',
      'Pay-by-app with real-time countdown timer.',
    ],
  },
  {
    id: 'ob-comm',
    brand_key: 'garage',
    name: 'Commercial Street Underground Garage',
    address: 'Tasker Town, Shivaji Nagar, Bengaluru',
    lat: 12.9822,
    lon: 77.6083,
    distance_str: '1.8 km',
    distance_km: 1.8,
    status_label: 'Filling up • 24 open bays',
    hours: '7:00 AM - 11:00 PM',
    score: 88,
    price_tier: '₹40/hr',
    price_car: '₹40/hr',
    free_spots: 24,
    capacity: 160,
    type: 'underground',
    headline: 'Underground Civic Parking Structure',
    bullets: [
      'Underground shelter protecting vehicles from weather.',
      'Two-wheeler and four-wheeler designated parking wings.',
      'Security guards and automated ticket dispensers.',
    ],
  },
  {
    id: 'ob-indiranagar',
    brand_key: 'ev',
    name: 'Indiranagar 100ft Road EV Hub',
    address: '100 Feet Road, HAL 2nd Stage, Bengaluru',
    lat: 12.9735,
    lon: 77.6410,
    distance_str: '2.5 km',
    distance_km: 2.5,
    status_label: 'Available • 45 open bays',
    hours: 'Open 24/7',
    score: 94,
    price_tier: '₹40/hr',
    price_car: '₹40/hr',
    free_spots: 45,
    capacity: 110,
    type: 'ev',
    has_ev: true,
    headline: 'Fast EV Hub & Surface Parking Plaza',
    bullets: [
      '12 dedicated high-output EV charging bays.',
      'Well-lit asphalt surface lot with wide turning lanes.',
      'Real-time bay occupancy synced to OpenPark telemetry.',
    ],
  },
  {
    id: 'ob-koramangala',
    brand_key: 'multilevel',
    name: 'Koramangala 80ft Road Parking Deck',
    address: '80 Feet Road, 4th Block, Koramangala, Bengaluru',
    lat: 12.9352,
    lon: 77.6245,
    distance_str: '4.2 km',
    distance_km: 4.2,
    status_label: 'Available • 52 open bays',
    hours: 'Open 24/7',
    score: 96,
    price_tier: '₹40/hr',
    price_car: '₹40/hr',
    free_spots: 52,
    capacity: 180,
    type: 'multilevel',
    headline: 'Multi-Level Tech Corridor Parking Plaza',
    bullets: [
      'Spacious 4-story facility serving Koramangala dining hub.',
      'Covered ramp access with license plate recognition.',
      'Bicycle & EV bike battery swap station.',
    ],
  },
  {
    id: 'ob-cunningham',
    brand_key: 'valet',
    name: 'Cunningham Road Automated Valet Bay',
    address: 'Cunningham Road, Vasanth Nagar, Bengaluru',
    lat: 12.9858,
    lon: 77.5938,
    distance_str: '1.6 km',
    distance_km: 1.6,
    status_label: 'Available • 38 open bays',
    hours: '7:00 AM - 12:00 AM',
    score: 97,
    price_tier: '₹50/hr',
    price_car: '₹50/hr',
    free_spots: 38,
    capacity: 85,
    type: 'valet',
    headline: 'Automated Rotary Stack & Valet Drop',
    bullets: [
      'Automated mechanical puzzle parking system.',
      'Valet concierge for effortless drop-off and pickup.',
      '100% covered and secure against theft & damage.',
    ],
  },
];

export function getBrandAvatarSvg(brandKey?: string): string {
  switch (brandKey) {
    case 'ev':
      return `<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="#5ce1a6" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2" fill="#5ce1a6"/></svg>`;
    case 'garage':
    case 'multilevel':
    case 'covered':
      return `<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="#5ce1a6" stroke-width="2.2" stroke-linecap="round"><path d="M3 21h18M5 21V7l7-4 7 4v14M9 10h6M9 14h6M9 18h6"/></svg>`;
    case 'valet':
      return `<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="#f59e0b" stroke-width="2.2"><circle cx="7.5" cy="15.5" r="5.5"/><path d="m21 2-9.6 9.6"/><path d="m15.5 7.5 3 3"/><path d="m18.5 4.5 3 3"/></svg>`;
    default:
      return `<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="#5ce1a6" stroke-width="2.2"><rect x="3" y="3" width="18" height="18" rx="5"/><path d="M9 17V7h4.5a3.5 3.5 0 0 1 0 7H9" stroke-width="2.5"/></svg>`;
  }
}

export function getAvatarClass(brandKey?: string): string {
  return `ob-avatar-${brandKey || 'parking'}`;
}

const g = (typeof window !== 'undefined' ? window : {}) as OutletBuddyWindow;

export const OutletBuddyEngine = {
  selectedStoreId: null as string | number | null,
  stores: OUTLETBUDDY_STORES,
  isInitialized: false,
  getBrandAvatarSvg,
  getAvatarClass,

  init(): void {
    if (this.isInitialized) return;
    this.isInitialized = true;

    document.body.classList.add('theme-outletbuddy');
    this.selectedStoreId = null;
    this.hideDetailPopover();
    this.bindControls();

    if (g.UIController?.renderLotList && g.STATE) {
      g.UIController.renderLotList(g.STATE.lots || []);
    }
  },

  bindControls(): void {
    document.getElementById('ob-popover-btn-close')?.addEventListener('click', () => {
      this.hideDetailPopover();
    });

    const sInput = document.getElementById('ob-search-input') as HTMLInputElement | null;
    sInput?.addEventListener('input', (e: Event) => {
      const target = e.target as HTMLInputElement | null;
      const q = (target?.value || '').toLowerCase().trim();
      const filtered = this.stores.filter(
        (s) =>
          s.name.toLowerCase().includes(q) ||
          s.headline.toLowerCase().includes(q) ||
          s.address.toLowerCase().includes(q)
      );
      this.renderSidebarStores(filtered);
    });

    document.getElementById('ob-filter-open-now')?.addEventListener('click', () => {
      g.ParkingApp?.showToast?.('Filter: Showing Lots Open Now', 'info', 1800);
    });

    document.getElementById('ob-filter-sort-by')?.addEventListener('click', () => {
      this.stores.sort((a, b) => a.distance_km - b.distance_km);
      this.renderSidebarStores();
      g.ParkingApp?.showToast?.('Sorted by Nearest Lots', 'info', 1800);
    });

    document.getElementById('ob-btn-back')?.addEventListener('click', () => {
      g.UIController?.switchTab?.('explore');
      this.hideDetailPopover();
    });

    document.getElementById('ob-popover-btn-more')?.addEventListener('click', () => {
      const store = this._findLotById(this.selectedStoreId);
      if (store) {
        const headline = 'headline' in store ? store.headline : undefined;
        g.ParkingApp?.showToast?.(`${store.name}: ${headline || store.address || 'Smart Parking'}`, 'info', 2500);
      }
    });

    document.getElementById('ob-popover-btn-nav')?.addEventListener('click', () => {
      const store = this._findLotById(this.selectedStoreId);
      if (store && g.NavigationEngine?.startTrip) {
        g.NavigationEngine.startTrip({
          id: store.id,
          name: store.name,
          lat: store.lat,
          lon: store.lon,
          distance_km: store.distance_km,
          eta_mins: store.eta_mins || 3,
        });
        this.hideDetailPopover();
      }
    });
  },

  _findLotById(lotId: string | number | null): ParkingLot | SmartParkingHub | null {
    if (lotId == null) return null;
    const allLots = Array.isArray(g.STATE?.lots) ? g.STATE.lots : [];
    return (
      allLots.find((s) => String(s.id) === String(lotId)) ||
      this.stores.find((s) => String(s.id) === String(lotId)) ||
      null
    );
  },

  renderSidebarStores(list?: ParkingLot[]): void {
    const targetList = list ?? this.stores;
    if (g.UIController?.renderLotList) {
      const renderList = g.STATE?.lots && g.STATE.lots.length > 0 ? g.STATE.lots : targetList;
      g.UIController.renderLotList(renderList);
      return;
    }

    const container = document.getElementById('ob-stores-list');
    if (!container) return;

    container.innerHTML = '';
    if (!targetList.length) {
      container.innerHTML = `
        <div style="text-align: center; padding: 30px 10px; color: #888; font-size: 13px;">
          No parking lots match your search.
        </div>
      `;
      return;
    }

    targetList.forEach((lot) => {
      const hub = lot as Partial<SmartParkingHub>;
      const isSelected = lot.id === this.selectedStoreId;
      const card = document.createElement('div');
      card.className = `ob-store-card pressable ${isSelected ? 'is-active-selected' : ''}`;
      card.dataset.storeId = String(lot.id);

      const brandKey = hub.brand_key || 'smart_bay';
      card.innerHTML = `
        <div class="ob-card-avatar ${getAvatarClass(brandKey)}">
          ${getBrandAvatarSvg(brandKey)}
        </div>
        <div class="ob-card-body">
          <div class="ob-card-title">${lot.name}</div>
          <div class="ob-card-meta">
            <span class="ob-meta-dist">${hub.distance_str || (lot.distance_km ? `${lot.distance_km} km` : '0.8 km')}</span>
            <span class="ob-meta-dot">•</span>
            <span class="ob-meta-status-mint">${hub.status_label || 'Available'}</span>
          </div>
        </div>
      `;

      card.addEventListener('click', () => {
        this.selectStore(lot.id, true);
      });
      container.appendChild(card);
    });
  },

  selectStore(storeId: string | number | null, flyMap = true): void {
    if (storeId == null) return;
    const store = this._findLotById(storeId);
    if (!store) return;
    this.selectedStoreId = storeId;

    document.querySelectorAll<HTMLElement>('.ob-store-card, .lot-card').forEach((c) => {
      const matches = c.dataset.storeId === String(storeId) || c.dataset.lotId === String(storeId);
      c.classList.toggle('is-active-selected', matches);
      c.classList.toggle('is-selected', matches);
    });

    g.MapEngine?.highlightMarker?.(storeId);

    const coords = parseCoordinatePair(store as unknown as Record<string, unknown>);
    if (flyMap && g.MapEngine?.map && coords) {
      const offsetLon = window.innerWidth >= 900 ? coords.lon - 0.0032 : coords.lon;
      const offsetLat = window.innerWidth >= 900 ? coords.lat - 0.0006 : coords.lat;
      g.MapEngine.map.flyTo({
        center: [offsetLon, offsetLat],
        zoom: 15.8,
        pitch: 30,
        bearing: 0,
        speed: 0.9,
        essential: true,
      });
    }

    this.drawMintRoute(store);
    this.showDetailPopover(store);
  },

  drawMintRoute(store: ParkingLot): void {
    const map = g.MapEngine?.map;
    if (!map || !store) return;

    let startCoord: { lat: number; lon: number } | null = null;
    if ((g.STATE?.hasRealDeviceFix || g.STATE?.isManualLocation) && g.STATE?.userLocation) {
      const uLat = toFiniteCoord(g.STATE.userLocation.lat);
      const uLng = toFiniteCoord(g.STATE.userLocation.lng);
      if (isValidLatLon(uLat, uLng)) {
        startCoord = { lat: uLat, lon: uLng };
      }
    } else if (g.STATE?.selectedPlace) {
      startCoord = parseCoordinatePair(g.STATE.selectedPlace as unknown as Record<string, unknown>);
    }

    if (!startCoord) return;

    const endCoord = parseCoordinatePair(store as unknown as Record<string, unknown>);
    if (!endCoord) return;

    const midLng = (startCoord.lon + endCoord.lon) / 2;
    const routeCoords: [number, number][] = [
      [startCoord.lon, startCoord.lat],
      [midLng, startCoord.lat],
      [midLng, endCoord.lat],
      [endCoord.lon, endCoord.lat],
    ];

    if (!map.getSource('route')) {
      map.addSource('route', {
        type: 'geojson',
        data: { type: 'FeatureCollection', features: [] },
      });
    }

    if (!map.getLayer('route-casing')) {
      map.addLayer({
        id: 'route-casing',
        type: 'line',
        source: 'route',
        layout: { 'line-join': 'round', 'line-cap': 'round' },
        paint: { 'line-color': '#5ce1a6', 'line-width': 12, 'line-opacity': 0.45, 'line-blur': 4 },
      });
    } else {
      map.setPaintProperty('route-casing', 'line-color', '#5ce1a6');
      map.setPaintProperty('route-casing', 'line-width', 12);
      map.setPaintProperty('route-casing', 'line-opacity', 0.45);
      map.setPaintProperty('route-casing', 'line-blur', 4);
    }

    if (!map.getLayer('route-line')) {
      map.addLayer({
        id: 'route-line',
        type: 'line',
        source: 'route',
        layout: { 'line-join': 'round', 'line-cap': 'round' },
        paint: { 'line-color': '#5ce1a6', 'line-width': 5, 'line-opacity': 1.0 },
      });
    } else {
      map.setPaintProperty('route-line', 'line-color', '#5ce1a6');
      map.setPaintProperty('route-line', 'line-width', 5);
      map.setPaintProperty('route-line', 'line-opacity', 1.0);
    }

    map.getSource('route')?.setData({
      type: 'Feature',
      geometry: { type: 'LineString', coordinates: routeCoords },
    });
  },

  showDetailPopover(lot: ParkingLot): void {
    const popover = document.getElementById('outletbuddy-popover');
    if (!popover || !lot) return;

    const hub = lot as Partial<SmartParkingHub>;
    const nameLower = (lot.name || '').toLowerCase();
    let brandKey = hub.brand_key || 'parking';
    if (!hub.brand_key) {
      if (lot.has_ev || nameLower.includes('ev')) brandKey = 'ev';
      else if (lot.type === 'multilevel' || lot.type === 'underground' || /garage|deck|mall/i.test(nameLower)) {
        brandKey = 'garage';
      } else if (/valet/i.test(nameLower)) {
        brandKey = 'valet';
      }
    }

    const avatarBox = document.getElementById('ob-popover-avatar');
    if (avatarBox) {
      avatarBox.className = `ob-card-avatar ${getAvatarClass(brandKey)}`;
      avatarBox.innerHTML = getBrandAvatarSvg(brandKey);
    }

    const titleEl = document.getElementById('ob-popover-title');
    if (titleEl) titleEl.innerText = lot.name || 'Smart Parking';

    const distEl = document.getElementById('ob-popover-dist');
    if (distEl) distEl.innerText = hub.distance_str || (lot.distance_km ? `${lot.distance_km} km` : '0.8 km');

    const statusEl = document.getElementById('ob-popover-status');
    if (statusEl) statusEl.innerText = hub.status_label || `${lot.status || 'Available'} • ${lot.free_spots || 42} open bays`;

    const scoreEl = document.getElementById('ob-popover-score');
    if (scoreEl) scoreEl.innerText = String(hub.score || 98);

    const hoursEl = document.getElementById('ob-popover-hours');
    if (hoursEl) hoursEl.innerText = lot.hours || 'Open 24/7';

    const tierEl = document.getElementById('ob-popover-tier');
    if (tierEl) {
      const rateText = lot.price_car ? `${String(lot.price_car).replace('/hr', '').replace('/h', '')}/hr` : '₹40/hr';
      tierEl.innerHTML = `<span style="font-size: 13px;">🅿️</span> <span style="font-weight:700; color:#5ce1a6; font-size:12px;">${rateText}</span>`;
    }

    const headEl = document.getElementById('ob-popover-headline');
    if (headEl) headEl.innerText = hub.headline || `${lot.name} • Smart Bay Guidance`;

    const bulletsEl = document.getElementById('ob-popover-bullets');
    if (bulletsEl) {
      const free = lot.free_spots || 42;
      const total = lot.capacity || 100;
      const bullets =
        Array.isArray(hub.bullets) && hub.bullets.length > 0
          ? hub.bullets
          : [
              `${free} of ${total} bays vacant and monitored in real-time.`,
              lot.has_ev || brandKey === 'ev'
                ? 'Fast DC EV charging stations available on site.'
                : 'Spacious designated bays for 4-wheelers & two-wheelers.',
              'Fastag & UPI contactless automated exit enabled.',
            ];
      bulletsEl.innerHTML = bullets.map((b) => `<li>${b}</li>`).join('');
    }

    popover.classList.add('is-visible');
  },

  hideDetailPopover(): void {
    document.getElementById('outletbuddy-popover')?.classList.remove('is-visible');
  },
};

if (typeof window !== 'undefined') {
  g.OutletBuddyEngine = OutletBuddyEngine;
}
