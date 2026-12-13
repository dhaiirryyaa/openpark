/**
 * OpenPark - EV Charging Queue Wait-Time Estimator
 * Computes estimated wait time in minutes based on active charger bays and vehicles ahead.
 */

export interface EvQueueEstimate {
  estimatedWaitMin: number;
  statusLabel: 'Immediate Bay Available' | 'Short Queue' | 'Moderate Queue' | 'Busy Hub';
}

export function estimateEvQueueWait(
  vehiclesAhead = 0,
  activeChargers = 2,
  avgChargeMins = 28
): EvQueueEstimate {
  const queued = Math.max(0, Number(vehiclesAhead) || 0);
  const chargers = Math.max(1, Number(activeChargers) || 1);
  const sessionMins = Math.max(5, Number(avgChargeMins) || 28);

  if (queued === 0) {
    return { estimatedWaitMin: 0, statusLabel: 'Immediate Bay Available' };
  }

  const waitMin = Math.round((queued * sessionMins) / chargers);
  const statusLabel =
    waitMin <= 15 ? 'Short Queue' : waitMin <= 35 ? 'Moderate Queue' : 'Busy Hub';
  return {
    estimatedWaitMin: waitMin,
    statusLabel,
  };
}
