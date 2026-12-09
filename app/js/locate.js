// locate.js – honest "where am I" for OpenPark.
// Rule: the map only moves when we have a REAL fix. No default spot, no IP guess, no random lot.
// Coordinates: browser gives {latitude, longitude}; MapLibre wants [lon, lat].

export const LOC = (typeof window !== 'undefined' && window.__openpark_loc) || {
  state: 'idle',
  source: null,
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
let fallbackGraceTimer = null;

export function startLocating({ timeoutMs = 15000 } = {}) {
  if (!('geolocation' in navigator)) return set({ state: 'unavailable' });
  if (!window.isSecureContext) return set({ state: 'insecure' }); // geolocation needs HTTPS or localhost

  set({ state: 'locating' });
  if (watchId != null) {
    navigator.geolocation.clearWatch(watchId);
    watchId = null;
  }
  if (fallbackGraceTimer != null) {
    clearTimeout(fallbackGraceTimer);
    fallbackGraceTimer = null;
  }

  let settledGps = LOC.source === 'gps';
  let permissionDenied = false;

  const ok = (p) => {
    const { latitude: lat, longitude: lon, accuracy, speed, heading, altitude } = p.coords;
    if (!Number.isFinite(lat) || !Number.isFinite(lon) || (lat === 0 && lon === 0)) return;
    const now = p.timestamp || Date.now();
    const acc = Number.isFinite(Number(accuracy)) ? Number(accuracy) : 100;

    // Reject only wildly invalid readings (> 50 km) unless we have nothing else yet
    if (acc > 50000 && LOC.source === 'gps') {
      console.warn(`[GPS] Coarse reading rejected (${Math.round(acc)}m). Keeping current fix.`);
      return;
    }

    // Prevent degradation: keep precise <= 200m GPS fix instead of letting coarse readings overwrite it
    if (LOC.source === 'gps' && LOC.lat != null && LOC.accuracy != null && LOC.accuracy <= 200 && (now - LOC.ts < 30000)) {
      if (acc > LOC.accuracy * 3 && acc > 250) {
        return;
      }
    }

    settledGps = true;
    if (fallbackGraceTimer != null) {
      clearTimeout(fallbackGraceTimer);
      fallbackGraceTimer = null;
    }

    set({
      state: acc <= 80 ? 'precise' : 'acceptable',
      source: 'gps',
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
    if (permissionDenied || LOC.source === 'gps') return false;
    try {
      const res = await fetch('/api/geolocate');
      if (!res.ok) return false;
      const data = await res.json();
      if (data && data.status === 'ok' && Number.isFinite(Number(data.lat)) && Number.isFinite(Number(data.lon))) {
        const dLat = Number(data.lat);
        const dLon = Number(data.lon);
        if (dLat === 0 && dLon === 0) return false;
        // Only apply IP approximation when we still have no real browser GPS fix
        if (LOC.source !== 'gps' && !permissionDenied) {
          set({
            state: 'approximate',
            source: 'ip',
            lat: dLat,
            lon: dLon,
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
    if (e && e.code === 1) {
      permissionDenied = true;
      if (fallbackGraceTimer != null) {
        clearTimeout(fallbackGraceTimer);
        fallbackGraceTimer = null;
      }
      if (watchId != null) {
        navigator.geolocation.clearWatch(watchId);
        watchId = null;
      }
      set({ state: 'denied' });
      return;
    }
    if (LOC.source === 'gps' || LOC.lat != null) return;
    const recovered = await tryNetworkFallback();
    if (!recovered && LOC.lat == null) {
      set({ state: (e && e.code === 2) ? 'unavailable' : 'timeout' });
    }
  };

  // Call geolocation synchronously before any async checks to preserve user activation on Safari/iOS/Chrome
  // 1) Fast cached / OS Wi-Fi CoreLocation fix so laptops & indoor devices lock quickly
  navigator.geolocation.getCurrentPosition(ok, (e) => {
    if (e && e.code === 1) fail(e);
  }, {
    enableHighAccuracy: false,
    timeout: Math.max(8000, timeoutMs),
    maximumAge: 60000
  });

  // 2) Hardware GNSS / high-accuracy query with low-accuracy retry on error/timeout
  navigator.geolocation.getCurrentPosition(ok, (e) => {
    if (e && e.code === 1) return fail(e);
    navigator.geolocation.getCurrentPosition(ok, fail, {
      enableHighAccuracy: false,
      timeout: timeoutMs,
      maximumAge: 120000
    });
  }, { enableHighAccuracy: true, timeout: Math.min(timeoutMs, 10000), maximumAge: 15000 });

  // 3) Continuous watch: start with high accuracy, and downgrade watch to Wi-Fi/OS if high accuracy is unavailable/times out indoors
  watchId = navigator.geolocation.watchPosition(ok, (e) => {
    if (e && e.code === 1) return fail(e);
    if (e && (e.code === 2 || e.code === 3)) {
      if (watchId != null) {
        navigator.geolocation.clearWatch(watchId);
      }
      watchId = navigator.geolocation.watchPosition(ok, (e2) => {
        if (e2 && e2.code === 1) fail(e2);
      }, { enableHighAccuracy: false, maximumAge: 30000, timeout: 30000 });
    }
  }, { enableHighAccuracy: true, maximumAge: 10000, timeout: 20000 });

  // 4) Non-blocking temporary IP area preview after 5.5s if device GPS has not locked yet (never overwrites real GPS)
  fallbackGraceTimer = setTimeout(() => {
    if (!settledGps && !permissionDenied && LOC.source !== 'gps') {
      tryNetworkFallback();
    }
  }, 5500);

  // React non-blockingly if the user toggles browser permission in site settings
  try {
    navigator.permissions?.query({ name: 'geolocation' }).then((perm) => {
      if (!perm) return;
      perm.onchange = () => {
        if (perm.state === 'granted') startLocating({ timeoutMs });
        else if (perm.state === 'denied') set({ state: 'denied' });
      };
    }).catch(() => {});
  } catch { /* Permissions API not available (older Safari) */ }
}

export function stopLocating() {
  if (fallbackGraceTimer != null) {
    clearTimeout(fallbackGraceTimer);
    fallbackGraceTimer = null;
  }
  if (watchId != null) {
    navigator.geolocation.clearWatch(watchId);
    watchId = null;
  }
}

export const LOCATION_MESSAGES = {
  locating: 'Finding your location…',
  precise: 'Live GPS active',
  acceptable: 'Live GPS active',
  approximate: 'Approximate area from IP — waiting for browser GPS fix',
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
