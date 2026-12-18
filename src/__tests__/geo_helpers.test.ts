import test from 'node:test';
import assert from 'node:assert/strict';

import { expandBoundingBox } from '../utils/bbox.ts';
import { calculateBearingDelta } from '../utils/bearing.ts';
import { degreesToCardinal } from '../utils/cardinal_direction.ts';
import { degreesToCompass } from '../utils/compass_heading.ts';
import { decimalToDMS } from '../utils/coord_converter.ts';
import { calculateBearing, calculateDistanceKm } from '../utils/geo.ts';
import { calculateBoundingCenter } from '../utils/geo_center.ts';
import { classifyGeolocationError } from '../utils/geo_errors.ts';
import { clampMapPitch } from '../utils/pitch_clamp.ts';
import { calculateTargetZoom } from '../utils/zoom_interpolator.ts';
import { getClusterRadiusMeters } from '../utils/zoom_radius.ts';

test('calculateDistanceKm and calculateBearing compute accurate planar/spherical outputs', () => {
  const km = calculateDistanceKm(12.9716, 77.5946, 12.9716, 77.5946);
  assert.equal(km, 0);

  const eastBearing = calculateBearing(12.9716, 77.5946, 12.9716, 77.6946);
  assert.ok(Math.abs(eastBearing - 90) < 0.2, `Expected ~90° East, got ${eastBearing}`);

  const northBearing = calculateBearing(12.9716, 77.5946, 13.0716, 77.5946);
  assert.ok(northBearing < 0.1 || northBearing > 359.9, `Expected ~0° North, got ${northBearing}`);
});

test('bearing delta, cardinal directions, and 16-point compass headings wrap cleanly', () => {
  assert.equal(calculateBearingDelta(350, 10), 20);
  assert.equal(calculateBearingDelta(10, 350), -20);
  assert.equal(degreesToCardinal(0), 'N');
  assert.equal(degreesToCardinal(225), 'SW');
  assert.equal(degreesToCompass(22.5).label, 'NNE');
  assert.equal(degreesToCompass(Number.NaN).label, 'N');
});

test('bounding box expansion, bounding center, and DMS formatter behave consistently', () => {
  const box = expandBoundingBox({ minLat: 12.9, maxLat: 13.0, minLon: 77.5, maxLon: 77.6 }, 1.11);
  assert.ok(box.minLat < 12.9 && box.maxLat > 13.0);
  assert.ok(box.minLon < 77.5 && box.maxLon > 77.6);

  const center = calculateBoundingCenter([
    { lat: 12.0, lon: 77.0 },
    [79.0, 14.0],
  ]);
  assert.deepEqual(center, { lat: 13.0, lon: 78.0 });
  assert.deepEqual(calculateBoundingCenter([]), { lat: 0, lon: 0 });

  assert.equal(decimalToDMS(12.9716, true), `12°58'17"N`);
  assert.equal(decimalToDMS(-77.5, false), `77°30'0"W`);
});

test('geolocation error classifier, pitch clamp, and zoom helpers return valid bounds', () => {
  assert.equal(classifyGeolocationError(null).code, 0);
  assert.equal(classifyGeolocationError({ code: 1 }).code, 1);
  assert.equal(classifyGeolocationError({ code: 3 }).code, 3);

  assert.equal(clampMapPitch(55, 11), 25);
  assert.equal(clampMapPitch(55, 13.5), 45);
  assert.equal(clampMapPitch(55, 16), 55);

  assert.equal(calculateTargetZoom(0.3), 17.5);
  assert.equal(calculateTargetZoom(10), 12.5);
  assert.ok(getClusterRadiusMeters(18) >= 15);
  assert.ok(getClusterRadiusMeters(8) <= 1500);
});
