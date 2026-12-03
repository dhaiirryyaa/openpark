/**
 * OpenPark - Split-Fare Parking Cost Divider
 * Divides parking tariff totals cleanly across carpool passengers with exact paise/rupee rounding.
 */

/**
 * Compute per-passenger share and remainder adjustment.
 * @param {number} totalAmount
 * @param {number} passengers
 * @returns {{ perPerson: number, remainder: number, shares: number[] }}
 */
export function splitParkingCost(totalAmount = 0, passengers = 1) {
  const total = Math.max(0, Math.round(Number(totalAmount) || 0));
  const count = Math.max(1, Math.floor(Number(passengers) || 1));

  const baseShare = Math.floor(total / count);
  const remainder = total - baseShare * count;
  const shares = Array.from({ length: count }, (_, idx) => (idx === 0 ? baseShare + remainder : baseShare));

  return { perPerson: baseShare, remainder, shares };
}
