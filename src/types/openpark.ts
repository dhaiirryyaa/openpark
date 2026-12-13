/**
 * Core strict domain types for the OpenPark frontend & telemetry engine.
 * Using explicit nullable vs valid coordinate types prevents null -> 0 ([0, 0]) coercion bugs.
 */

export type LocateStatus =
  | 'idle'
  | 'locating'
  | 'precise'
  | 'acceptable'
  | 'denied'
  | 'unavailable'
  | 'timeout'
  | 'insecure';

export type LocationSource = 'gps' | 'manual' | 'drag' | 'search-set' | 'default' | null;

export interface LocationState {
  state: LocateStatus;
  source: LocationSource;
  lat: number | null;
  lon: number | null;
  accuracy: number | null;
  speed?: number | null;
  heading?: number | null;
  altitude?: number | null;
  ts: number;
}

export type LocateListener = (loc: LocationState) => void;

export interface StartLocatingOptions {
  timeoutMs?: number;
}

export interface ValidLatLon {
  lat: number;
  lon: number;
}

export interface VehicleLocationFix {
  lat: number;
  lng: number;
  speed: number;
  speedMs: number;
  heading: number;
  altitude: number;
  accuracy: number;
  source?: LocationSource;
  timestamp: number;
}

export interface ParkingLot {
  id: string | number;
  name: string;
  address?: string;
  city?: string;
  lat: number;
  lon: number;
  lng?: number;
  capacity?: number;
  total_spots?: number;
  free_spots?: number;
  available?: number;
  price_car?: string;
  price_bike?: string;
  price_note?: string;
  distance_km?: number;
  distance_str?: string;
  eta_mins?: number;
  updated_mins?: number;
  has_ev?: boolean;
  covered?: boolean;
  type?: string;
  legality_status?: string;
  status?: string;
  category?: string;
  brand?: string;
  logo?: string;
  tagline?: string;
  highlights?: string[];
  rating?: number;
  hours?: string;
  badge?: string;
}

export interface SearchedPlace {
  name: string;
  address?: string;
  lat: number;
  lon: number;
  badge?: string;
  category?: string;
  distance_km?: number | null;
}

export interface RouteStep {
  instruction: string;
  dist: string;
}

export interface RouteResult {
  coordinates: [number, number][];
  steps?: RouteStep[];
  source?: string;
  distance_km?: number | string;
  duration_min?: number | string;
}

export interface NavigationTrip extends ParkingLot {
  destination?: ParkingLot;
  startTime: number;
}

export type ToastTone = 'info' | 'success' | 'warning' | 'error';

export interface MapLibreMarkerLike {
  setLngLat(lngLat: [number, number]): MapLibreMarkerLike;
  addTo(map: MapLibreMapLike): MapLibreMarkerLike;
  getLngLat(): { lng: number; lat: number };
  getElement?(): HTMLElement;
  remove(): void;
  on?(event: string, fn: () => void): void;
}

export interface MapLibreGeoJsonSourceLike {
  setData(data: unknown): void;
}

export interface MapLibreMapLike {
  on(event: string, fn: (ev: unknown) => void): void;
  once(event: string, fn: (ev: unknown) => void): void;
  loaded?(): boolean;
  getContainer(): HTMLElement | null;
  getSource(id: string): MapLibreGeoJsonSourceLike | undefined;
  addSource(id: string, spec: unknown): void;
  getLayer(id: string): unknown;
  addLayer(spec: unknown): void;
  moveLayer(id: string): void;
  getBearing(): number;
  getZoom(): number;
  flyTo(opts: Record<string, unknown>): void;
  easeTo(opts: Record<string, unknown>): void;
  jumpTo(opts: Record<string, unknown>): void;
}

export interface OpenParkGlobalContext {
  MapEngine?: {
    map?: MapLibreMapLike | null;
    vehicleEl?: HTMLElement | null;
    destinationMarker?: MapLibreMarkerLike | null;
    markers?: Array<{ element?: HTMLElement; marker?: MapLibreMarkerLike }>;
    renderLotMarkers?: (lots: ParkingLot[]) => void;
    setDestinationMarker?: (place: { lat: number; lon: number; name?: string } | null) => void;
    createVehicleMarker?: () => void;
  };
  NavigationEngine?: {
    routePoints?: [number, number][];
    loadRoute?: (origin: unknown, destination: unknown) => Promise<void>;
  };
  STATE?: Record<string, unknown>;
}
