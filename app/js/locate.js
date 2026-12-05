// locate.js – honest "where am I" for OpenPark.
// Rule: the map only moves when we have a REAL fix. No default spot, no IP guess, no random lot.
// Coordinates: browser gives {latitude, longitude}; MapLibre wants [lon, lat].

export const LOC = (typeof window !== 'undefined' && window.__openpark_loc) || {
  state: 'idle',
  lat: null,
  lon: null,
  accuracy: null,
  ts: 0
};
if (typeof window !== 'undefined') {
  window.__openpark_loc = LOC;
}

const listeners = (typeof window !== 'undefined' && window.__openpark_loc_listeners) || new Set();
if (typeof window !== 'undefined') {
  window.__openpark_loc_listeners = listeners;
}

export const onLocation = (fn) => {
  listeners.add(fn);
  if (LOC.lat != null && LOC.lon != null) {
    try { fn({ ...LOC }); } catch (e) { console.error('[locate] listener error:', e); }
  }
  return () => listeners.delete(fn);
};

const set = (patch) => {
  Object.assign(LOC, patch);
  listeners.forEach((f) => {
    try { f({ ...LOC }); } catch (e) { console.error('[locate] listener error:', e); }
  });
};

let watchId = null;

export async function startLocating({ timeoutMs = 15000 } = {}) {
  if (!('geolocation' in navigator)) return set({ state: 'unavailable' });
  if (!window.isSecureContext) return set({ state: 'insecure' }); // geolocation needs HTTPS or localhost

  try { // react if the user flips the permission in browser settings
    const perm = await navigator.permissions?.query({ name: 'geolocation' });
    if (perm) {
      perm.onchange = () => {
        if (perm.state === 'granted') startLocating();
        else if (perm.state === 'denied') set({ state: 'denied' });
      };
    }
  } catch { /* Permissions API not available (older Safari) – fine */ }

  set({ state: 'locating' });
  if (watchId != null) {
    navigator.geolocation.clearWatch(watchId);
    watchId = null;
  }

  const ok = (p) => {
    const { latitude: lat, longitude: lon, accuracy, speed, heading, altitude } = p.coords;
    if (!Number.isFinite(lat) || !Number.isFinite(lon)) return;
    const now = p.timestamp || Date.now();
    const acc = Number.isFinite(Number(accuracy)) ? Number(accuracy) : 100;

    // Reject only wildly invalid readings (> 25 km); allow Wi-Fi/CoreLocation fixes (e.g. 50m - 5000m)
    if (acc > 25000) {
      console.warn(`[GPS] Coarse reading rejected (${Math.round(acc)}m). Waiting for valid fix.`);
      return;
    }

    // Prevent degradation: if we already have a crisp fix (<= 200m), reject sudden jumps to much poorer accuracy
    if (LOC.lat != null && LOC.accuracy != null && LOC.accuracy <= 200 && (now - LOC.ts < 30000)) {
      if (acc > LOC.accuracy * 3 && acc > 250) {
        return;
      }
    }

    set({
      state: acc <= 80 ? 'precise' : 'acceptable',
      lat,
      lon,
      accuracy: acc,
      speed: (speed != null && !isNaN(speed)) ? Math.max(0, speed * 3.6) : null,
      heading: (heading != null && !isNaN(heading)) ? heading : null,
      altitude: altitude || null,
      ts: now
    });
  };

  const tryNetworkFallback = async () => {
    try {
      const res = await fetch('/api/geolocate');
      if (!res.ok) return false;
      const data = await res.json();
      if (data && data.status === 'ok' && Number.isFinite(Number(data.lat)) && Number.isFinite(Number(data.lon))) {
        if (LOC.lat == null) {
          set({
            state: 'acceptable',
            lat: Number(data.lat),
            lon: Number(data.lon),
            accuracy: 2500,
            speed: null,
            heading: null,
            altitude: null,
            ts: Date.now()
          });
        }
        return true;
      }
    } catch {}
    return false;
  };

  const fail = async (e) => {
    if (LOC.lat != null) return;
    if (e && e.code === 1) {
      set({ state: 'denied' });
      return;
    }
    const recovered = await tryNetworkFallback();
    if (!recovered && LOC.lat == null) {
      set({ state: (e && e.code === 2) ? 'unavailable' : 'timeout' });
    }
  };

  // 1) Fast cached / OS Wi-Fi CoreLocation fix so laptops & indoor devices lock quickly
  navigator.geolocation.getCurrentPosition(ok, () => {}, {
    enableHighAccuracy: false,
    timeout: 6000,
    maximumAge: 60000
  });

  // 2) Hardware GNSS / high-accuracy query with low-accuracy fallback on timeout/unavailable
  navigator.geolocation.getCurrentPosition(ok, (e) => {
    if (e.code === 1) return fail(e);
    navigator.geolocation.getCurrentPosition(ok, fail, {
      enableHighAccuracy: false,
      timeout: timeoutMs,
      maximumAge: 120000
    });
  }, { enableHighAccuracy: true, timeout: Math.min(timeoutMs, 8000), maximumAge: 15000 });

  // 3) Keep refining continuously via watchPosition
  watchId = navigator.geolocation.watchPosition(ok, (e) => {
    if (e.code === 1) fail(e);
  }, { enableHighAccuracy: true, maximumAge: 10000, timeout: 20000 });
}

export function stopLocating() {
  if (watchId != null) {
    navigator.geolocation.clearWatch(watchId);
    watchId = null;
  }
}

export const LOCATION_MESSAGES = {
  locating: 'Finding your location…',
  precise: 'Live GPS active',
  acceptable: 'Live GPS active',
  denied: 'Location access is blocked. Allow it in your browser’s site settings.',
  unavailable: 'Couldn’t get a location fix. Turn on device location or Wi-Fi.',
  timeout: 'GPS fix taking longer than expected. Retrying…',
  insecure: 'Location requires a secure (HTTPS) connection.',
};

if (typeof window !== 'undefined') {
  window.OpenParkLocate = {
    LOC,
    onLocation,
    startLocating,
    stopLocating,
    LOCATION_MESSAGES
  };
  window.LOC = LOC;
}
