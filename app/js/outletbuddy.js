/**
 * OpenPark - OutletBuddy Interactive Map UI Engine
 * Grounded in Dribbble 25108863: "OutletBuddy - Interactive Map for Nearby Store Searches"
 * Designer: Kyrylo Soliar for SOLAR Digital
 */

(function (window) {
  'use strict';

  // Premier Smart Parking Facilities across Bengaluru Core Hubs (No retail shops)
  const OUTLETBUDDY_STORES = [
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
        'Fastag and UPI automated contactless exit.'
      ]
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
        'Pre-booking available via OpenPark smart app.'
      ]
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
        'Professional valet attendants and 24/7 security patrol.'
      ]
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
        'Pay-by-app with real-time countdown timer.'
      ]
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
        'Security guards and automated ticket dispensers.'
      ]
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
        'Real-time bay occupancy synced to OpenPark telemetry.'
      ]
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
        'Bicycle & EV bike battery swap station.'
      ]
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
        '100% covered and secure against theft & damage.'
      ]
    }
  ];

  // Sleek parking medallions matching the luxury dark charcoal & mint aesthetic
  function getBrandAvatarSvg(brandKey) {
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

  function getAvatarClass(brandKey) {
    return `ob-avatar-${brandKey || 'parking'}`;
  }

  const OutletBuddyEngine = {
    selectedStoreId: null,
    stores: OUTLETBUDDY_STORES,
    isInitialized: false,
    getBrandAvatarSvg,
    getAvatarClass,

    init() {
      if (this.isInitialized) return;
      this.isInitialized = true;

      // Apply luxury dark charcoal & mint OutletBuddy theme without selecting any random spot
      document.body.classList.add('theme-outletbuddy');
      this.selectedStoreId = null;
      this.hideDetailPopover();

      this.bindControls();

      // Render honest empty or existing state until real GPS fix or search resolves
      if (window.UIController && window.UIController.renderLotList && window.STATE) {
        window.UIController.renderLotList(window.STATE.lots || []);
      }
    },

    bindControls() {
      // Popover Close button
      const btnClose = document.getElementById('ob-popover-btn-close');
      if (btnClose) {
        btnClose.addEventListener('click', () => {
          this.hideDetailPopover();
        });
      }

      // Search input handler
      const sInput = document.getElementById('ob-search-input');
      if (sInput) {
        sInput.addEventListener('input', (e) => {
          const q = (e.target.value || '').toLowerCase().trim();
          const filtered = this.stores.filter(s =>
            s.name.toLowerCase().includes(q) ||
            s.headline.toLowerCase().includes(q) ||
            s.address.toLowerCase().includes(q)
          );
          this.renderSidebarStores(filtered);
        });
      }

      // Filter: Open Now dropdown
      const filterOpen = document.getElementById('ob-filter-open-now');
      if (filterOpen) {
        filterOpen.addEventListener('click', () => {
          if (window.ParkingApp) {
            window.ParkingApp.showToast("Filter: Showing Stores Open Now", "info", 1800);
          }
        });
      }

      // Filter: Sort by Nearest
      const filterSort = document.getElementById('ob-filter-sort-by');
      if (filterSort) {
        filterSort.addEventListener('click', () => {
          this.stores.sort((a, b) => a.distance_km - b.distance_km);
          this.renderSidebarStores();
          if (window.ParkingApp) {
            window.ParkingApp.showToast("Sorted by Nearest Stores", "info", 1800);
          }
        });
      }

      // Back button
      const btnBack = document.getElementById('ob-btn-back');
      if (btnBack) {
        btnBack.addEventListener('click', () => {
          if (window.UIController && window.UIController.switchTab) {
            window.UIController.switchTab('explore');
          }
          this.hideDetailPopover();
        });
      }

      // Popover CTA: More Details
      const btnMore = document.getElementById('ob-popover-btn-more');
      if (btnMore) {
        btnMore.addEventListener('click', () => {
          const store = this._findLotById(this.selectedStoreId);
          if (store && window.ParkingApp) {
            window.ParkingApp.showToast(`${store.name}: ${store.headline || store.address || 'Smart Parking'}`, 'info', 2500);
          }
        });
      }

      // Popover CTA: Navigate
      const btnNav = document.getElementById('ob-popover-btn-nav');
      if (btnNav) {
        btnNav.addEventListener('click', () => {
          const store = this._findLotById(this.selectedStoreId);
          if (store && window.NavigationEngine && window.NavigationEngine.startTrip) {
            window.NavigationEngine.startTrip({
              id: store.id,
              name: store.name,
              lat: store.lat,
              lon: store.lon,
              distance_km: store.distance_km,
              eta_mins: store.eta_mins || 3
            });
            this.hideDetailPopover();
          }
        });
      }
    },

    _findLotById(lotId) {
      if (lotId == null) return null;
      const allLots = (window.STATE && Array.isArray(window.STATE.lots)) ? window.STATE.lots : [];
      return allLots.find(s => String(s.id) === String(lotId)) || this.stores.find(s => String(s.id) === String(lotId)) || null;
    },

    renderSidebarStores(list = this.stores) {
      if (window.UIController && window.UIController.renderLotList) {
        const renderList = (window.STATE && window.STATE.lots && window.STATE.lots.length > 0)
          ? window.STATE.lots
          : list;
        window.UIController.renderLotList(renderList);
        return;
      }
      const container = document.getElementById('ob-stores-list');
      if (!container) return;

      container.innerHTML = '';
      if (!list || list.length === 0) {
        container.innerHTML = `
          <div style="text-align: center; padding: 30px 10px; color: #888; font-size: 13px;">
            No stores or parking lots match your search.
          </div>
        `;
        return;
      }

      list.forEach(store => {
        const isSelected = store.id === this.selectedStoreId;
        const card = document.createElement('div');
        card.className = `ob-store-card pressable ${isSelected ? 'is-active-selected' : ''}`;
        card.dataset.storeId = store.id;

        const avatarSvg = getBrandAvatarSvg(store.brand_key);
        const avatarClass = getAvatarClass(store.brand_key);

        card.innerHTML = `
          <div class="ob-card-avatar ${avatarClass}">
            ${avatarSvg}
          </div>
          <div class="ob-card-body">
            <div class="ob-card-title">${store.name}</div>
            <div class="ob-card-meta">
              <span class="ob-meta-dist">${store.distance_str}</span>
              <span class="ob-meta-dot">•</span>
              <span class="ob-meta-status-mint">${store.status_label}</span>
            </div>
          </div>
          <div class="ob-card-actions-right">
            <svg class="ob-badge-verified" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
              <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>
              <polyline points="9 12 11 14 15 10"/>
            </svg>
            <svg class="ob-badge-sentiment" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <circle cx="12" cy="12" r="10"/>
              <path d="M8 14s1.5 2 4 2 4-2 4-2"/>
              <line x1="9" y1="9" x2="9.01" y2="9"/>
              <line x1="15" y1="9" x2="15.01" y2="9"/>
            </svg>
          </div>
        `;

        card.addEventListener('click', () => {
          this.selectStore(store.id, true);
        });

        container.appendChild(card);
      });
    },

    selectStore(storeId, flyMap = true) {
      if (storeId == null) return;
      const store = this._findLotById(storeId);
      if (!store) return;
      this.selectedStoreId = storeId;

      // Update active card styling
      document.querySelectorAll('.ob-store-card, .lot-card').forEach(c => {
        const matches = (c.dataset.storeId === String(storeId) || c.dataset.lotId === String(storeId));
        c.classList.toggle('is-active-selected', matches);
        c.classList.toggle('is-selected', matches);
      });

      // Update map markers
      if (window.MapEngine && window.MapEngine.highlightMarker) {
        window.MapEngine.highlightMarker(storeId);
      }

      // Smooth camera fly - offset longitude slightly west so store pin is framed in the right map canvas, completely clear of the floating popover card
      if (flyMap && window.MapEngine && window.MapEngine.map) {
        const lonVal = Number(store.lon !== undefined ? store.lon : store.lng);
        const latVal = Number(store.lat);
        if (Number.isFinite(lonVal) && Number.isFinite(latVal)) {
          const offsetLon = window.innerWidth >= 900 ? (lonVal - 0.0032) : lonVal;
          const offsetLat = window.innerWidth >= 900 ? (latVal - 0.0006) : latVal;
          window.MapEngine.map.flyTo({
            center: [offsetLon, offsetLat],
            zoom: 15.8,
            pitch: 30,
            bearing: 0,
            speed: 0.9,
            essential: true
          });
        }
      }

      // Render glowing mint green route line if a valid origin exists
      this.drawMintRoute(store);

      // Show floating popover card
      this.showDetailPopover(store);
    },

    drawMintRoute(store) {
      if (!window.MapEngine || !window.MapEngine.map || !store) return;
      const map = window.MapEngine.map;

      // Resolve real user origin or searched place origin (never hardcoded or [0, 0] null-coerced coords)
      let startLng = null;
      let startLat = null;
      if (window.STATE && (window.STATE.hasRealDeviceFix || window.STATE.isManualLocation) && window.STATE.userLocation) {
        const rawLng = window.STATE.userLocation.lng;
        const rawLat = window.STATE.userLocation.lat;
        if (rawLng !== null && rawLng !== undefined && rawLat !== null && rawLat !== undefined) {
          const nLng = Number(rawLng);
          const nLat = Number(rawLat);
          if (Number.isFinite(nLng) && Number.isFinite(nLat) && !(nLng === 0 && nLat === 0)) {
            startLng = nLng;
            startLat = nLat;
          }
        }
      } else if (window.STATE && window.STATE.selectedPlace) {
        const rawLng = window.STATE.selectedPlace.lon;
        const rawLat = window.STATE.selectedPlace.lat;
        if (rawLng !== null && rawLng !== undefined && rawLat !== null && rawLat !== undefined) {
          const nLng = Number(rawLng);
          const nLat = Number(rawLat);
          if (Number.isFinite(nLng) && Number.isFinite(nLat) && !(nLng === 0 && nLat === 0)) {
            startLng = nLng;
            startLat = nLat;
          }
        }
      }

      if (!Number.isFinite(startLng) || !Number.isFinite(startLat)) {
        return;
      }

      const endLng = Number(store.lon !== undefined ? store.lon : store.lng);
      const endLat = Number(store.lat);
      if (!Number.isFinite(endLng) || !Number.isFinite(endLat)) return;

      // Realistic street polyline dogleg
      const midLng = (startLng + endLng) / 2;
      const routeCoords = [
        [startLng, startLat],
        [midLng, startLat],
        [midLng, endLat],
        [endLng, endLat]
      ];

      if (!map.getSource('route')) {
        map.addSource('route', {
          type: 'geojson',
          data: { type: 'FeatureCollection', features: [] }
        });
      }

      // Upgrade route layers to mint neon glow
      if (!map.getLayer('route-casing')) {
        map.addLayer({
          id: 'route-casing',
          type: 'line',
          source: 'route',
          layout: { 'line-join': 'round', 'line-cap': 'round' },
          paint: {
            'line-color': '#5ce1a6',
            'line-width': 12,
            'line-opacity': 0.45,
            'line-blur': 4
          }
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
          paint: {
            'line-color': '#5ce1a6',
            'line-width': 5,
            'line-opacity': 1.0
          }
        });
      } else {
        map.setPaintProperty('route-line', 'line-color', '#5ce1a6');
        map.setPaintProperty('route-line', 'line-width', 5);
        map.setPaintProperty('route-line', 'line-opacity', 1.0);
      }

      const rSource = map.getSource('route');
      if (rSource) {
        rSource.setData({
          type: 'Feature',
          geometry: { type: 'LineString', coordinates: routeCoords }
        });
      }
    },

    showDetailPopover(lot) {
      const popover = document.getElementById('outletbuddy-popover');
      if (!popover || !lot) return;

      const nameLower = (lot.name || '').toLowerCase();
      let brandKey = lot.brand_key || 'parking';
      if (!lot.brand_key) {
        if (lot.has_ev || nameLower.includes('ev')) brandKey = 'ev';
        else if (lot.type === 'multilevel' || lot.type === 'underground' || /garage|deck|mall/i.test(nameLower)) brandKey = 'garage';
        else if (/valet/i.test(nameLower)) brandKey = 'valet';
      }

      const avatarBox = document.getElementById('ob-popover-avatar');
      if (avatarBox) {
        avatarBox.className = `ob-card-avatar ${getAvatarClass(brandKey)}`;
        avatarBox.innerHTML = getBrandAvatarSvg(brandKey);
      }

      const titleEl = document.getElementById('ob-popover-title');
      if (titleEl) titleEl.innerText = lot.name || 'Smart Parking';

      const distEl = document.getElementById('ob-popover-dist');
      if (distEl) distEl.innerText = lot.distance_str || (lot.distance_km ? `${lot.distance_km} km` : '0.8 km');

      const statusEl = document.getElementById('ob-popover-status');
      if (statusEl) statusEl.innerText = lot.status_label || `${lot.status || 'Available'} • ${lot.free_spots || 42} open bays`;

      const scoreEl = document.getElementById('ob-popover-score');
      if (scoreEl) scoreEl.innerText = lot.score || 98;

      const hoursEl = document.getElementById('ob-popover-hours');
      if (hoursEl) hoursEl.innerText = lot.hours || 'Open 24/7';

      const tierEl = document.getElementById('ob-popover-tier');
      if (tierEl) {
        const rateText = lot.price_car ? `${String(lot.price_car).replace('/hr', '').replace('/h', '')}/hr` : '₹40/hr';
        tierEl.innerHTML = `<span style="font-size: 13px;">🅿️</span> <span style="font-weight:700; color:#5ce1a6; font-size:12px;">${rateText}</span>`;
      }

      const headEl = document.getElementById('ob-popover-headline');
      if (headEl) headEl.innerText = lot.headline || `${lot.name} • Smart Bay Guidance`;

      const bulletsEl = document.getElementById('ob-popover-bullets');
      if (bulletsEl) {
        const free = lot.free_spots || 42;
        const total = lot.capacity || 100;
        const bullets = Array.isArray(lot.bullets) && lot.bullets.length > 0 ? lot.bullets : [
          `${free} of ${total} bays vacant and monitored in real-time.`,
          `${lot.has_ev || brandKey === 'ev' ? 'Fast DC EV charging stations available on site.' : 'Spacious designated bays for 4-wheelers & two-wheelers.'}`,
          `Fastag & UPI contactless automated exit enabled.`
        ];
        bulletsEl.innerHTML = bullets.map(b => `<li>${b}</li>`).join('');
      }

      popover.classList.add('is-visible');
    },

    hideDetailPopover() {
      const popover = document.getElementById('outletbuddy-popover');
      if (popover) {
        popover.classList.remove('is-visible');
      }
    }
  };

  window.OutletBuddyEngine = OutletBuddyEngine;

})(window);
