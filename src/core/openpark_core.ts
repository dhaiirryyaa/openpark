import {
  toFiniteCoord,
  isValidLatLon,
  parseCoordinatePair,
  calculateDistanceMeters,
  shortestAngleDiff,
  bearingDegrees,
  formatRemainingDistanceKm,
  formatRemainingMinutes,
} from '../geo/coords.ts';
import { createToastDeduplicator, showToastMessage } from './toast_manager.ts';

export const OpenParkCore = {
  toFiniteCoord,
  isValidLatLon,
  parseCoordinatePair,
  calculateDistanceMeters,
  shortestAngleDiff,
  bearingDegrees,
  formatRemainingDistanceKm,
  formatRemainingMinutes,
  createToastDeduplicator,
  showToastMessage,
};

if (typeof window !== 'undefined') {
  (window as unknown as Record<string, unknown>).OpenParkCore = OpenParkCore;
}

export * from '../geo/coords.ts';
export * from './toast_manager.ts';
