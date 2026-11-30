/**
 * OpenPark - OutletBuddy Interactive Map UI Engine
 * Grounded in Dribbble 25108863: "OutletBuddy - Interactive Map for Nearby Store Searches"
 * Designer: Kyrylo Soliar for SOLAR Digital
 */

(function (window) {
  'use strict';

  // Signature stores from Dribbble shot 25108863 + prime Bengaluru hubs
  const OUTLETBUDDY_STORES = [
    {
      id: 'ob-adidas',
      brand_key: 'adidas',
      name: 'Adidas',
      address: 'Brigade Road, Central Hub, Bengaluru',
      lat: 12.9716,
      lon: 77.5946,
      distance_str: '0.5 mi',
      distance_km: 0.8,
      status_label: "Open 'til 6pm",
      hours: "Open 'til 6pm",
      score: 100,
      price_tier: '$$$$$',
      tier_level: 2, // 2 white, 3 gray
      headline: 'The largest Adidas store in the city',
      bullets: [
        'Flagship collection, sportswear & exclusive footwear drops.',
        '2 hours validated free parking for store customers.',
        'Fast 60kW DC EV charging stations in underground garage.'
      ],
      free_spots: 42,
      capacity: 120,
      type: 'retail_flagship'
    },
    {
      id: 'ob-nike',
      brand_key: 'nike',
      name: 'Nike',
      address: 'Indiranagar 100ft Road, Bengaluru',
      lat: 12.9735,
      lon: 77.6010,
      distance_str: '0.7 mi',
      distance_km: 1.1,
      status_label: "Open 'til 6pm",
      hours: "Open 'til 6pm",
      score: 80,
      price_tier: '$$$$$',
      tier_level: 2,
      headline: 'Nike Running Experience & Innovation Hub',
      bullets: [
        'Complete Pegasus & Alphafly running gait trial track.',
        'Dedicated surface parking bays with valet concierge.',
        'Digital self-checkout and instant locker pickup.'
      ],
      free_spots: 18,
      capacity: 80,
      type: 'retail_flagship'
    },
    {
      id: 'ob-puma',
      brand_key: 'puma',
      name: 'Puma',
      address: 'MG Road Promenade, Bengaluru',
      lat: 12.9690,
      lon: 77.5985,
      distance_str: '0.3 mi',
      distance_km: 0.5,
      status_label: "Open 'til 6pm",
      hours: "Open 'til 6pm",
      score: 100,
      price_tier: '$$$$$',
      tier_level: 2,
      headline: 'Puma Nitro Performance Lab & Lifestyle Center',
      bullets: [
        'Motorsport & speed-performance footwear laboratory.',
        'Complimentary customer parking in basement B1.',
        'Wheelchair accessible with elevator connection.'
      ],
      free_spots: 26,
      capacity: 90,
      type: 'retail_flagship'
    },
    {
      id: 'ob-underarmour',
      brand_key: 'underarmour',
      name: 'Under Armour',
      address: 'Lavelle Road Corner, Bengaluru',
      lat: 12.9702,
      lon: 77.5920,
      distance_str: '0.2 mi',
      distance_km: 0.3,
      status_label: "Open 'til 6pm",
      hours: "Open 'til 6pm",
      score: 80,
      price_tier: '$$$$$',
      tier_level: 3,
      headline: 'Under Armour Athlete Training Apparel Hub',
      bullets: [
        'Curry Brand & Project Rock athlete gear center.',
        'Reserved commercial delivery and customer EV bays.',
        'Contactless barrier gates with automatic plate recognition.'
      ],
      free_spots: 14,
      capacity: 65,
      type: 'retail_flagship'
    },
    {
      id: 'ob-timberland',
      brand_key: 'timberland',
      name: 'Timberland',
      address: 'Church Street Walking Street, Bengaluru',
      lat: 12.9675,
      lon: 77.5935,
      distance_str: '0.4 mi',
      distance_km: 0.6,
      status_label: "Open 'til 6pm",
      hours: "Open 'til 6pm",
      score: 80,
      price_tier: '$$$$$',
      tier_level: 3,
      headline: 'Timberland Heritage Boots & Outdoor Outpost',
      bullets: [
        'Yellow Boot customization and leather care station.',
        'Shaded ground-level parking lot with security patrol.',
        '15-minute free grace period for quick customer pickups.'
      ],
      free_spots: 31,
      capacity: 75,
      type: 'retail_flagship'
    },
    {
      id: 'ob-ea7',
      brand_key: 'ea7',
      name: 'EA7 Emporio Armani',
      address: 'UB City Collection, Vittal Mallya Road',
      lat: 12.9780,
      lon: 77.5910,
      distance_str: '2.1 mi',
      distance_km: 3.4,
      status_label: "Open 'til 6pm",
      hours: "Open 'til 6pm",
      score: 95,
      price_tier: '$$$$$',
      tier_level: 4,
      headline: 'EA7 Luxury Sportswear & VIP Valet Lounge',
      bullets: [
        'Italian designer athletic wear & private fitting salons.',
        'VIP valet drop-off directly at store entrance.',
        'Secure underground parking with CCTV monitoring.'
      ],
      free_spots: 55,
      capacity: 150,
      type: 'luxury_retail'
    },
    {
      id: 'ob-converse',
      brand_key: 'converse',
      name: 'Converse',
      address: 'Commercial Street, Tasker Town, Bengaluru',
      lat: 12.9650,
      lon: 77.6040,
      distance_str: '2.5 mi',
      distance_km: 4.0,
      status_label: "Open 'til 6pm",
      hours: "Open 'til 6pm",
      score: 80,
      price_tier: '$$$$$',
      tier_level: 2,
      headline: 'Converse Chuck Taylor Customization Street Lab',
      bullets: [
        'Custom sneaker embroidery & print laboratory.',
        'Multi-level garage nearby with 120 vacant bays.',
        'Covered bicycle racks & scooter charging ports.'
      ],
      free_spots: 60,
      capacity: 180,
      type: 'retail_flagship'
    },
    {
      id: 'ob-ubcity',
      brand_key: 'ubcity',
      name: 'UB City Luxury Deck',
      address: '24 Vittal Mallya Road, Bengaluru',
      lat: 12.9719,
      lon: 77.5958,
      distance_str: '0.1 mi',
      distance_km: 0.2,
      status_label: 'Open 24/7',
      hours: 'Open 24/7',
      score: 98,
      price_tier: '$$$$$',
      tier_level: 4,
      headline: 'Premier Covered Multi-Level Automated Parking',
      bullets: [
        '600+ multi-tier covered bays with real-time sensors.',
        '12 ultra-fast 120kW DC charging bays on Level P2.',
        'Direct air-conditioned mall and dining bridge access.'
      ],
      free_spots: 142,
      capacity: 650,
      type: 'multilevel'
    }
  ];

  // Precise brand avatars matching the Dribbble artwork
  function getBrandAvatarSvg(brandKey) {
    switch (brandKey) {
      case 'adidas':
        return `<svg viewBox="0 0 24 24" width="22" height="22"><path d="M2 18h3.8L3.2 13.5H1zM8 18h3.8L7.8 8.5H5.1zM14 18h3.8L12.8 3.5h-2.8z" fill="#000000"/></svg>`;
      case 'nike':
        return `<svg viewBox="0 0 24 24" width="22" height="22"><path d="M21.7 5.3c-4.5 2.8-9.4 7.2-12.8 11.2-1.8 2.1-3.6 4.4-4.8 4.5-.7 0-1.2-.4-1.1-1.3.3-2.1 2.5-5.6 5.8-8.9C12.4 7.2 16.8 5 21.7 5.3z" fill="#111827"/></svg>`;
      case 'puma':
        return `<svg viewBox="0 0 24 24" width="22" height="22"><path fill="#000000" d="M18.8 8.2c-.3-.5-.8-.8-1.4-.8-1.1 0-2.2.6-2.9 1.5-.7.9-1.1 2.1-1.1 3.3 0 .4.1.8.2 1.2-1.2-.6-2.6-1-4.1-1-2.8 0-5.3 1.4-6.8 3.6l1.6 1c1.2-1.8 3.1-2.8 5.2-2.8 1.4 0 2.7.4 3.7 1.1l.6.4.4-.6c.7-1.1 1.9-1.8 3.2-1.8.8 0 1.5.3 2 .8l1.4-1.4c-.9-1-2.1-1.6-3.4-1.6z"/><circle cx="16" cy="6" r="1.5" fill="#000000"/></svg>`;
      case 'underarmour':
        return `<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="#000000" stroke-width="2.6" stroke-linecap="round"><path d="M7 6v6a5 5 0 0 0 10 0V6"/><path d="M17 18v-6a5 5 0 0 0-10 0v6"/></svg>`;
      case 'timberland':
        return `<svg viewBox="0 0 24 24" width="22" height="22"><path fill="#1c1917" d="M12 2a4 4 0 0 0-4 4c0 .3.03.6.1.9A3.5 3.5 0 0 0 5 10c0 1.5 1 2.8 2.4 3.2v3.8h2.3V14h4.6v3h2.3v-3.8c1.4-.4 2.4-1.7 2.4-3.2 0-1.6-1.1-3-2.6-3.4.1-.3.1-.6.1-.9a4 4 0 0 0-4-4h-2.5z"/></svg>`;
      case 'ea7':
        return `<svg viewBox="0 0 24 24" width="22" height="22"><text x="12" y="16" font-size="9" font-weight="900" text-anchor="middle" fill="#ffffff" font-family="-apple-system, BlinkMacSystemFont, sans-serif" letter-spacing="0.5">EA7</text></svg>`;
      case 'converse':
        return `<svg viewBox="0 0 24 24" width="22" height="22"><circle cx="12" cy="12" r="9" fill="none" stroke="#ffffff" stroke-width="1.8"/><polygon points="12 4 14.5 9 20 9.8 16 13.7 17 19.2 12 16.5 7 19.2 8 13.7 4 9.8 9.5 9 12 4" fill="#ffffff"/></svg>`;
      case 'ubcity':
        return `<svg viewBox="0 0 24 24" width="22" height="22"><polygon points="12 2 2 9 12 22 22 9 12 2" fill="#60a5fa" stroke="#ffffff" stroke-width="1.2"/></svg>`;
      default:
        return `<svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor"><rect x="3" y="3" width="18" height="18" rx="4"/><path d="M9 17V7h4.5a3.5 3.5 0 0 1 0 7H9"/></svg>`;
    }
  }

  function getAvatarClass(brandKey) {
    return `ob-avatar-${brandKey || 'parking'}`;
  }

  const OutletBuddyEngine = {
    selectedStoreId: 'ob-adidas',
    stores: OUTLETBUDDY_STORES,
    isInitialized: false,
    getBrandAvatarSvg,
    getAvatarClass,

    init() {
      if (this.isInitialized) return;
      this.isInitialized = true;

      // Ensure theme-outletbuddy class is present and welcome modal is cleared
      document.body.classList.add('theme-outletbuddy');
      document.body.classList.remove('welcome-active');
      const welcome = document.getElementById('welcome-overlay');
      if (welcome) welcome.classList.add('is-hidden');

      // Integrate OutletBuddy stores into global application state
      if (window.STATE) {
        if (!Array.isArray(window.STATE.lots)) window.STATE.lots = [];
        const existingIds = new Set(window.STATE.lots.map(l => String(l.id)));
        const newStores = this.stores.filter(s => !existingIds.has(String(s.id)));
        window.STATE.lots = [...newStores, ...window.STATE.lots];
      }

      this.bindControls();
      this.renderSidebarStores();

      // Automatically render map markers and select default store (Adidas as featured in Dribbble shot)
      const renderAndSelect = () => {
        if (window.MapEngine && window.MapEngine.renderLotMarkers && window.STATE) {
          window.MapEngine.renderLotMarkers(window.STATE.lots);
        }
        if (window.UIController && window.UIController.renderLotList && window.STATE) {
          window.UIController.renderLotList(window.STATE.lots);
        }
        const defaultStore = this.stores[0];
        if (defaultStore) {
          this.selectStore(defaultStore.id, true);
        }
      };

      setTimeout(renderAndSelect, 400);
      setTimeout(renderAndSelect, 1200);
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
          const store = this.stores.find(s => s.id === this.selectedStoreId);
          if (store && window.ParkingApp) {
            window.ParkingApp.showToast(`${store.name}: ${store.headline}`, 'info', 2500);
          }
        });
      }

      // Popover CTA: Navigate
      const btnNav = document.getElementById('ob-popover-btn-nav');
      if (btnNav) {
        btnNav.addEventListener('click', () => {
          const store = this.stores.find(s => s.id === this.selectedStoreId);
          if (store && window.NavigationEngine && window.NavigationEngine.startTrip) {
            window.NavigationEngine.startTrip({
              id: store.id,
              name: store.name,
              lat: store.lat,
              lon: store.lon,
              distance_km: store.distance_km,
              eta_mins: 3
            });
            this.hideDetailPopover();
          }
        });
      }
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
      this.selectedStoreId = storeId;
      const store = this.stores.find(s => s.id === storeId) || this.stores[0];
      if (!store) return;

      // Update active card styling
      document.querySelectorAll('.ob-store-card, .lot-card').forEach(c => {
        const matches = (c.dataset.storeId === storeId || c.dataset.lotId === String(storeId));
        c.classList.toggle('is-active-selected', matches);
        c.classList.toggle('is-selected', matches);
      });

      // Update map markers
      if (window.MapEngine && window.MapEngine.highlightMarker) {
        window.MapEngine.highlightMarker(storeId);
      }

      // Smooth camera fly - offset longitude slightly west so store pin is framed in the right map canvas, completely clear of the floating popover card
      if (flyMap && window.MapEngine && window.MapEngine.map) {
        const offsetLon = window.innerWidth >= 900 ? (store.lon - 0.0032) : store.lon;
        const offsetLat = window.innerWidth >= 900 ? (store.lat - 0.0006) : store.lat;
        window.MapEngine.map.flyTo({
          center: [offsetLon, offsetLat],
          zoom: 15.8,
          pitch: 30,
          bearing: 0,
          speed: 0.9,
          essential: true
        });
      }

      // Render glowing mint green route line
      this.drawMintRoute(store);

      // Show floating popover card
      this.showDetailPopover(store);
    },

    drawMintRoute(store) {
      if (!window.MapEngine || !window.MapEngine.map) return;
      const map = window.MapEngine.map;

      // Synthesize smooth street route polyline to store
      const startLng = 77.5900;
      const startLat = 12.9680;
      const endLng = store.lon;
      const endLat = store.lat;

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

    showDetailPopover(store) {
      const popover = document.getElementById('outletbuddy-popover');
      if (!popover || !store) return;

      const avatarBox = document.getElementById('ob-popover-avatar');
      if (avatarBox) {
        avatarBox.className = `ob-card-avatar ${getAvatarClass(store.brand_key)}`;
        avatarBox.innerHTML = getBrandAvatarSvg(store.brand_key);
      }

      const titleEl = document.getElementById('ob-popover-title');
      if (titleEl) titleEl.innerText = store.name;

      const distEl = document.getElementById('ob-popover-dist');
      if (distEl) distEl.innerText = store.distance_str;

      const statusEl = document.getElementById('ob-popover-status');
      if (statusEl) statusEl.innerText = store.status_label;

      const scoreEl = document.getElementById('ob-popover-score');
      if (scoreEl) scoreEl.innerText = store.score;

      const hoursEl = document.getElementById('ob-popover-hours');
      if (hoursEl) hoursEl.innerText = store.hours;

      const tierEl = document.getElementById('ob-popover-tier');
      if (tierEl) {
        const activeCount = store.tier_level || 2;
        let tierHtml = '<span style="font-size: 13px;">👜</span> ';
        for (let i = 0; i < 5; i++) {
          if (i < activeCount) {
            tierHtml += '<span class="active-tier">$</span>';
          } else {
            tierHtml += '<span class="muted-tier">$</span>';
          }
        }
        tierEl.innerHTML = tierHtml;
      }

      const headEl = document.getElementById('ob-popover-headline');
      if (headEl) headEl.innerText = store.headline;

      const bulletsEl = document.getElementById('ob-popover-bullets');
      if (bulletsEl && Array.isArray(store.bullets)) {
        bulletsEl.innerHTML = store.bullets.map(b => `<li>${b}</li>`).join('');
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
