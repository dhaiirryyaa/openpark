import test from 'node:test';
import assert from 'node:assert/strict';

import { formatHourlyTariff } from '../utils/tariff_formatter.ts';
import { classifyBayVacancy } from '../utils/bay_status_label.ts';
import { formatSurgeBadge } from '../utils/surge_badge_formatter.ts';
import { getShiftCountdownLabel } from '../utils/shift_handoff_timer.ts';
import { checkVehicleClearance } from '../utils/vehicle_clearance.ts';
import { estimateParkingFee } from '../utils/fee_estimator.ts';
import { evaluateVehicleClearance } from '../utils/height_clearance_alert.ts';
import { splitParkingCost } from '../utils/split_fare.ts';
import { formatChargerAvailability } from '../utils/ev_charger_status.ts';
import { estimateEvQueueWait } from '../utils/ev_queue_estimator.ts';
import { evaluateDistanceMatrix } from '../utils/distance_matrix.ts';
import { filterParkingLots } from '../utils/parking_filters.ts';
import { createToastDeduplicator } from '../utils/toast_dedup.ts';
import { decodePolyline } from '../utils/polyline.ts';
import { calculateGST, formatINR } from '../utils/currency.ts';
import { getRetryDelayMs } from '../utils/retry_backoff.ts';
import { classifyGpsAccuracy } from '../utils/accuracy_classifier.ts';

test('formatHourlyTariff normalizes numeric and string inputs', () => {
  assert.equal(formatHourlyTariff(40), '₹40/hr');
  assert.equal(formatHourlyTariff('₹60/hr'), '₹60/hr');
  assert.equal(formatHourlyTariff(0), 'Free');
  assert.equal(formatHourlyTariff('free'), 'Free');
});

test('classifyBayVacancy maps open spots into Available, Filling up, and Full tiers', () => {
  assert.deepEqual(classifyBayVacancy(0, 100), { label: 'Full', tone: 'red' });
  assert.deepEqual(classifyBayVacancy(5, 100), { label: 'Full', tone: 'red' });
  assert.deepEqual(classifyBayVacancy(12, 100), { label: 'Filling up', tone: 'amber' });
  assert.deepEqual(classifyBayVacancy(42, 120), { label: 'Available', tone: 'mint' });
});

test('formatSurgeBadge classifies multiplier ranges accurately', () => {
  assert.deepEqual(formatSurgeBadge(1.0), { label: 'Standard Rate', tone: 'mint', isSurge: false });
  assert.deepEqual(formatSurgeBadge(1.25), { label: '1.25x Peak', tone: 'amber', isSurge: true });
  assert.deepEqual(formatSurgeBadge(1.8), { label: '1.80x High Demand', tone: 'red', isSurge: true });
});

test('getShiftCountdownLabel highlights urgent handoffs and ended shifts', () => {
  const now = Date.UTC(2026, 11, 13, 10, 0, 0);
  assert.deepEqual(getShiftCountdownLabel(now - 60_000, now), {
    label: 'Shift ended',
    minutesRemaining: 0,
    urgent: true,
  });
  assert.deepEqual(getShiftCountdownLabel(now + 10 * 60_000, now), {
    label: '10m left (handoff due)',
    minutesRemaining: 10,
    urgent: true,
  });
  assert.deepEqual(getShiftCountdownLabel(now + 95 * 60_000, now), {
    label: '1h 35m left',
    minutesRemaining: 95,
    urgent: false,
  });
});

test('vehicle clearance checks reject oversized dimensions and report headroom margin', () => {
  assert.equal(checkVehicleClearance({ heightM: 1.8, widthM: 1.9, weightKg: 1700 }, { maxHeightM: 2.1, maxWidthM: 2.2, maxWeightKg: 2500 }).fits, true);
  const tall = checkVehicleClearance({ heightM: 2.3 }, { maxHeightM: 2.1 });
  assert.equal(tall.fits, false);
  assert.equal(tall.reason, 'Exceeds headroom height limit');

  assert.equal(evaluateVehicleClearance(2.05, 2.1).warningLevel, 'tight');
  assert.equal(evaluateVehicleClearance(2.15, 2.1).allowed, false);
});

test('estimateParkingFee respects grace period, rounding, and surge multipliers', () => {
  assert.deepEqual(estimateParkingFee(10, 40, 15, 1.5), {
    totalFee: 0,
    billableHours: 0,
    isGracePeriod: true,
  });
  assert.deepEqual(estimateParkingFee(80, 40, 15, 1.5), {
    totalFee: 120,
    billableHours: 2,
    isGracePeriod: false,
  });
});

test('splitParkingCost divides fares deterministically without losing remainder units', () => {
  assert.deepEqual(splitParkingCost(100, 3), {
    perPerson: 33,
    remainder: 1,
    shares: [34, 33, 33],
  });
});

test('EV charger status and queue estimators format realistic telemetry', () => {
  assert.deepEqual(formatChargerAvailability(0, 0, 60), {
    label: 'No EV bays',
    state: 'offline',
    powerTag: '60kW DC',
  });
  assert.deepEqual(formatChargerAvailability(3, 6, 120), {
    label: '3/6 chargers free',
    state: 'ready',
    powerTag: '120kW DC',
  });
  assert.deepEqual(estimateEvQueueWait(2, 2, 30), {
    estimatedWaitMin: 30,
    statusLabel: 'Moderate Queue',
  });
});

test('distance matrix and parking filters rank and narrow candidate hubs', () => {
  const ranked = evaluateDistanceMatrix(
    { lat: 12.9716, lon: 77.5946 },
    [
      { id: 'far', lat: 13.05, lon: 77.65 },
      { id: 'near', lat: 12.975, lon: 77.598 },
    ]
  );
  assert.equal(ranked[0]?.id, 'near');
  assert.equal(ranked.length, 2);

  const filtered = filterParkingLots(
    [
      { has_ev: true, is_covered: true, price_hourly: 40, free_spots: 20 },
      { has_ev: false, is_covered: true, price_hourly: 30, free_spots: 5 },
    ],
    { evOnly: true, maxPrice: 50, minFreeBays: 10 }
  );
  assert.equal(filtered.length, 1);
});

test('toast dedup utility blocks duplicates inside window and allows after expiry', () => {
  const dedup = createToastDeduplicator(2000);
  assert.equal(dedup('GPS offline', 500), true);
  assert.equal(dedup('GPS offline', 1500), false);
  assert.equal(dedup('GPS offline', 2600), true);
});

test('polyline decoding, GST currency formatting, GPS accuracy, and retry backoff work cleanly', () => {
  const decoded = decodePolyline('_p~iF~ps|U_ulLnnqC_mqNvxq`@');
  assert.equal(decoded.length, 3);
  assert.ok(Math.abs((decoded[0]?.[1] ?? 0) - 38.5) < 0.01);

  assert.equal(formatINR(1250), '₹1,250');
  assert.deepEqual(calculateGST(100, 18), { base: 100, tax: 18, total: 118 });
  assert.equal(classifyGpsAccuracy(6).rating, 'HIGH');
  assert.equal(classifyGpsAccuracy(15).rating, 'MEDIUM');
  assert.equal(classifyGpsAccuracy(80).rating, 'LOW');
  assert.equal(getRetryDelayMs(0, 800, 20000), 880);
});
