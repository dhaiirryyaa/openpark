/**
 * OpenPark - Parking Duration Fee Estimator
 * Calculates parking costs with grace periods, hourly rate tiers, and surge multipliers.
 */

/**
 * Estimate parking tariff fee based on elapsed stay minutes
 * @param {number} stayMinutes - Duration in minutes
 * @param {number} hourlyRate - Base hourly price in INR
 * @param {number} [gracePeriodMinutes=15] - Free grace period
 * @param {number} [surgeMultiplier=1.0] - Dynamic pricing surge factor
 * @returns {{ totalFee: number, billableHours: number, isGracePeriod: boolean }}
 */
export function estimateParkingFee(stayMinutes, hourlyRate, gracePeriodMinutes = 15, surgeMultiplier = 1.0) {
  if (stayMinutes <= gracePeriodMinutes) {
    return { totalFee: 0, billableHours: 0, isGracePeriod: true };
  }

  const billableMinutes = stayMinutes - gracePeriodMinutes;
  const billableHours = Math.ceil(billableMinutes / 60);
  const baseTotal = billableHours * Math.max(0, hourlyRate);
  const totalFee = Math.round(baseTotal * Math.max(1.0, surgeMultiplier));

  return {
    totalFee,
    billableHours,
    isGracePeriod: false
  };
}
