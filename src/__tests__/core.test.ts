import test from 'node:test';
import assert from 'node:assert/strict';
import {
  toFiniteCoord,
  isValidLatLon,
  parseCoordinatePair,
  calculateDistanceMeters,
  shortestAngleDiff,
  formatRemainingDistanceKm,
  formatRemainingMinutes,
} from '../geo/coords.ts';
import { createToastDeduplicator } from '../core/toast_manager.ts';

test('toFiniteCoord rejects null, undefined, empty string, and NaN without coercing to 0', () => {
  assert.equal(Number.isNaN(toFiniteCoord(null)), true);
  assert.equal(Number.isNaN(toFiniteCoord(undefined)), true);
  assert.equal(Number.isNaN(toFiniteCoord('')), true);
  assert.equal(Number.isNaN(toFiniteCoord('abc')), true);
  assert.equal(toFiniteCoord(12.9716), 12.9716);
  assert.equal(toFiniteCoord('77.5946'), 77.5946);
  assert.equal(toFiniteCoord(0), 0);
});

test('isValidLatLon rejects null, [0, 0], and out-of-range coordinates', () => {
  assert.equal(isValidLatLon(null, null), false);
  assert.equal(isValidLatLon(0, 0), false);
  assert.equal(isValidLatLon(91, 77.5), false);
  assert.equal(isValidLatLon(12.9, 181), false);
  assert.equal(isValidLatLon(12.9716, 77.5946), true);
  assert.equal(isValidLatLon(26.9124, 75.7873), true);
});

test('parseCoordinatePair supports lat/lon, lng, and latitude/longitude aliases', () => {
  assert.equal(parseCoordinatePair({ lat: null, lng: null }), null);
  assert.equal(parseCoordinatePair({ lat: 0, lon: 0 }), null);
  assert.deepEqual(parseCoordinatePair({ latitude: 28.6139, longitude: 77.209 }), {
    lat: 28.6139,
    lon: 77.209,
  });
});

test('distance and angle math remain accurate', () => {
  const dist = calculateDistanceMeters(12.9716, 77.5946, 12.9756, 77.6066);
  assert.ok(dist > 1300 && dist < 1450);
  assert.equal(shortestAngleDiff(350, 10), 20);
  assert.equal(shortestAngleDiff(10, 350), -20);
});

test('trip metric formatters output unitless numeric strings cleanly', () => {
  assert.equal(formatRemainingDistanceKm(850), '0.85');
  assert.equal(formatRemainingDistanceKm(2450), '2.5');
  assert.equal(formatRemainingMinutes(2500, 25), 6);
});

test('toast deduplicator blocks duplicate keys inside cooldown window', () => {
  const shouldShow = createToastDeduplicator(2000);
  assert.equal(shouldShow('GPS Unavailable', 1000), true);
  assert.equal(shouldShow('GPS Unavailable', 2000), false);
  assert.equal(shouldShow('GPS Unavailable', 3500), true);
});
