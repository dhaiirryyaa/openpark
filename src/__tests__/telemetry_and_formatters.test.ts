import test from 'node:test';
import assert from 'node:assert/strict';

import { calculateDetourOverhead } from '../utils/detour_overhead.ts';
import { formatDistance } from '../utils/distance_formatter.ts';
import { calculateRoadGrade } from '../utils/elevation_grade.ts';
import { EventEmitter } from '../utils/event_emitter.ts';
import { formatCurrencyINR, formatDistanceKm, formatDurationMins } from '../utils/formatters.ts';
import { formatGraceCountdown } from '../utils/grace_countdown.ts';
import { getTimeOfDayGreeting } from '../utils/greetings.ts';
import { CompassHeadingSmoother } from '../utils/heading_filter.ts';
import { getAdaptivePollingInterval } from '../utils/power_throttle.ts';
import { tokenizeSearchQuery } from '../utils/search_tokenizer.ts';
import { convertSpeed } from '../utils/speed_converter.ts';
import { TelemetryEventQueue } from '../utils/telemetry_queue.ts';
import { formatRelativeTime } from '../utils/time.ts';
import { sanitizeUrlParams } from '../utils/url_sanitizer.ts';

test('distance, detour overhead, road grade, and speed converters compute expected metrics', () => {
  assert.equal(calculateDetourOverhead(1000, 1250), 25);
  assert.equal(calculateDetourOverhead(0, 500), 0);

  assert.equal(formatDistance(450), '450 m');
  assert.equal(formatDistance(2400), '2.4 km');
  assert.equal(formatDistance(1000, true), '0.6 mi');

  assert.equal(calculateRoadGrade(5, 100), 5);
  assert.equal(calculateRoadGrade(10, 0), 0);

  assert.ok(Math.abs(convertSpeed(36, 'kmh', 'mps') - 10) < 0.001);
  assert.ok(Math.abs(convertSpeed(10, 'mps', 'kmh') - 36) < 0.001);
});

test('grace countdown, greetings, time, currency, and duration formatters produce readable labels', () => {
  assert.deepEqual(formatGraceCountdown(0), {
    formatted: '00:00',
    isExpired: true,
    urgency: 'expired',
  });
  assert.deepEqual(formatGraceCountdown(90), {
    formatted: '01:30',
    isExpired: false,
    urgency: 'warning',
  });
  assert.deepEqual(formatGraceCountdown(300), {
    formatted: '05:00',
    isExpired: false,
    urgency: 'normal',
  });

  assert.equal(getTimeOfDayGreeting(9), 'Good morning');
  assert.equal(getTimeOfDayGreeting(14), 'Good afternoon');
  assert.equal(getTimeOfDayGreeting(19), 'Good evening');
  assert.equal(getTimeOfDayGreeting(23), 'Good night');

  assert.equal(formatDurationMins(42), '42m');
  assert.equal(formatDurationMins(125), '2h 5m');
  assert.equal(formatDistanceKm(0.75), '750m');
  assert.equal(formatDistanceKm(3.25), '3.3 km');
  assert.equal(formatRelativeTime(45), '45s');
  assert.equal(formatRelativeTime(3600), '1h');
  assert.ok(formatCurrencyINR(150).includes('150'));
});

test('search tokenizer and URL param sanitizer normalize unicode and strip empty params', () => {
  assert.deepEqual(tokenizeSearchQuery('Café MG-Road, Bengaluru'), [
    'cafe',
    'mg',
    'road',
    'bengaluru',
  ]);
  assert.deepEqual(
    sanitizeUrlParams({ q: 'Indiranagar 100ft', empty: '', nil: null, undef: undefined, limit: 10 }),
    { q: 'Indiranagar%20100ft', limit: '10' }
  );
});

test('EventEmitter, TelemetryEventQueue, CompassHeadingSmoother, and power throttle work cleanly', () => {
  const bus = new EventEmitter<{ ping: number }>();
  const seen: number[] = [];
  const off = bus.on('ping', (n) => seen.push(n));
  bus.emit('ping', 1);
  off();
  bus.emit('ping', 2);
  assert.deepEqual(seen, [1]);

  const batches: number[] = [];
  const queue = new TelemetryEventQueue<{ id: number }>(2);
  queue.push({ id: 1 }, (b) => batches.push(b.length));
  assert.equal(batches.length, 0);
  queue.push({ id: 2 }, (b) => batches.push(b.length));
  assert.deepEqual(batches, [2]);

  const smoother = new CompassHeadingSmoother(0.5);
  assert.equal(smoother.smooth(100), 100);
  const next = smoother.smooth(120);
  assert.ok(next > 100 && next <= 120);

  assert.equal(getAdaptivePollingInterval(0.1, false).throttleMode, 'battery_saver');
  assert.equal(getAdaptivePollingInterval(0.4, false).throttleMode, 'balanced');
  assert.equal(getAdaptivePollingInterval(0.1, true).throttleMode, 'performance');
});
