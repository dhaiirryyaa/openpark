/**
 * locate.ts – Strictly typed browser geolocation pipeline for OpenPark.
 * Rule: the map only moves when we have a REAL browser GPS fix.
 * No IP guess, no default spot redirect, no null -> 0 ([0, 0]) coordinates.
 */

import type {
  LocateListener,
  LocateStatus,
  LocationState,
  StartLocatingOptions,
} from '../types/openpark.ts';
import { isValidLatLon } from '../geo/coords.ts';

interface LocateGlobal extends Window {
  __openpark_loc?: LocationState;
  __openpark_loc_listeners?: Set<LocateListener>;
  OpenParkLocate?: {
    LOC: LocationState;
    onLocation: (fn: LocateListener) => () => boolean;
    startLocating: (opts?: StartLocatingOptions) => void;
    stopLocating: () => void;
    LOCATION_MESSAGES: Record<Exclude<LocateStatus, 'idle'>, string>;
  };
  LOC?: LocationState;
}

const g = (typeof window !== 'undefined' ? window : undefined) as LocateGlobal | undefined;

export const LOC: LocationState = (g && g.__openpark_loc) || {
  state: 'idle',
  source: null,
  lat: null,
  lon: null,
  accuracy: null,
  ts: 0,
};
if (g) {
  g.__openpark_loc = LOC;
}

const listeners: Set<LocateListener> = (g && g.__openpark_loc_listeners) || new Set<LocateListener>();
if (g) {
  g.__openpark_loc_listeners = listeners;
}

export const onLocation = (fn: LocateListener): (() => boolean) => {
  listeners.add(fn);
  if (LOC.lat != null && LOC.lon != null && LOC.source === 'gps') {
    try {
      fn({ ...LOC });
    } catch (e) {
      console.error('[locate] listener error:', e);
    }
  }
  return () => listeners.delete(fn);
};

const set = (patch: Partial<LocationState>): void => {
  Object.assign(LOC, patch);
  listeners.forEach((f) => {
    try {
      f({ ...LOC });
    } catch (e) {
      console.error('[locate] listener error:', e);
    }
  });
};

let watchId: number | null = null;

export function startLocating({ timeoutMs = 15000 }: StartLocatingOptions = {}): void {
  if (typeof navigator === 'undefined' || !('geolocation' in navigator)) {
    set({ state: 'unavailable' });
    return;
  }
  if (typeof window !== 'undefined' && !window.isSecureContext) {
    set({ state: 'insecure' });
    return;
  }

  set({ state: 'locating' });
  if (watchId != null) {
    navigator.geolocation.clearWatch(watchId);
    watchId = null;
  }

  let permissionDenied = false;

  const ok = (p: GeolocationPosition): void => {
    const { latitude: lat, longitude: lon, accuracy, speed, heading, altitude } = p.coords;
    if (!isValidLatLon(lat, lon)) return;
    const now = p.timestamp || Date.now();
    const acc = Number.isFinite(Number(accuracy)) ? Number(accuracy) : 100;

    if (acc > 25000) {
      console.warn(`[GPS] Coarse reading rejected (${Math.round(acc)}m). Waiting for valid fix.`);
      return;
    }

    if (LOC.source === 'gps' && LOC.lat != null && LOC.accuracy != null && LOC.accuracy <= 200 && now - LOC.ts < 30000) {
      if (acc > LOC.accuracy * 3 && acc > 250) {
        return;
      }
    }

    set({
      state: acc <= 80 ? 'precise' : 'acceptable',
      source: 'gps',
      lat,
      lon,
      accuracy: acc,
      speed: speed != null && !Number.isNaN(speed) ? Math.max(0, speed * 3.6) : null,
      heading: heading != null && !Number.isNaN(heading) ? heading : null,
      altitude: altitude || null,
      ts: now,
    });
  };

  const fail = (e?: GeolocationPositionError): void => {
    if (e) {
      console.warn('[GPS] Geolocation error:', e.code, e.message);
    }
    if (e && e.code === 1) {
      permissionDenied = true;
      if (watchId != null) {
        navigator.geolocation.clearWatch(watchId);
        watchId = null;
      }
      set({ state: 'denied' });
      return;
    }
    if (LOC.source === 'gps' && LOC.lat != null) return;
    set({ state: e && e.code === 2 ? 'unavailable' : 'timeout' });
  };

  const startWatch = (highAcc = true): void => {
    if (permissionDenied) return;
    if (watchId != null) {
      navigator.geolocation.clearWatch(watchId);
    }
    watchId = navigator.geolocation.watchPosition(
      ok,
      (e) => {
        if (e && e.code === 1) {
          fail(e);
          return;
        }
        if (!permissionDenied && highAcc && e && (e.code === 2 || e.code === 3)) {
          startWatch(false);
        }
      },
      { enableHighAccuracy: highAcc, maximumAge: highAcc ? 10000 : 30000, timeout: 25000 }
    );
  };

  navigator.geolocation.getCurrentPosition(
    (p) => {
      ok(p);
      startWatch(true);
    },
    (e) => {
      if (e && e.code === 1) {
        fail(e);
        return;
      }
      console.warn('[GPS] Initial Wi-Fi/OS probe failed, retrying high accuracy:', e?.code, e?.message);
      navigator.geolocation.getCurrentPosition(
        (p2) => {
          ok(p2);
          startWatch(true);
        },
        (e2) => {
          fail(e2);
          startWatch(false);
        },
        { enableHighAccuracy: true, timeout: Math.min(timeoutMs, 10000), maximumAge: 600000 }
      );
    },
    { enableHighAccuracy: false, timeout: Math.max(10000, timeoutMs), maximumAge: 300000 }
  );

  try {
    navigator.permissions
      ?.query({ name: 'geolocation' })
      .then((perm) => {
        if (!perm) return;
        perm.onchange = () => {
          if (perm.state === 'granted') startLocating({ timeoutMs });
          else if (perm.state === 'denied') set({ state: 'denied' });
        };
      })
      .catch(() => {});
  } catch {
    /* Permissions API unavailable */
  }
}

export function stopLocating(): void {
  if (watchId != null && typeof navigator !== 'undefined' && 'geolocation' in navigator) {
    navigator.geolocation.clearWatch(watchId);
    watchId = null;
  }
}

export const LOCATION_MESSAGES: Record<Exclude<LocateStatus, 'idle'>, string> = {
  locating: 'Finding your location…',
  precise: 'Live GPS active',
  acceptable: 'Live GPS active',
  denied: 'Location access is blocked. Allow it in your browser’s site settings.',
  unavailable:
    'Device GPS unavailable — enable Location Services for this browser in OS Settings (Wi-Fi on), or tap Pin My Spot.',
  timeout: 'GPS fix taking longer than expected. Retrying…',
  insecure: 'Location requires a secure (HTTPS) connection.',
};

if (g) {
  g.OpenParkLocate = {
    LOC,
    onLocation,
    startLocating,
    stopLocating,
    LOCATION_MESSAGES,
  };
  g.LOC = LOC;
}
