/**
 * OpenPark - Garage Height Clearance Safety Alert Helper
 * Evaluates whether a vehicle roof height fits within a garage beam clearance.
 */

/**
 * Check roof clearance margin against structure limit.
 * @param {number} vehicleHeightM
 * @param {number} structureClearanceM
 * @returns {{ allowed: boolean, marginCm: number, warningLevel: 'safe'|'tight'|'blocked' }}
 */
export function evaluateVehicleClearance(vehicleHeightM = 1.65, structureClearanceM = 2.1) {
  const vehicle = Math.max(0, Number(vehicleHeightM) || 0);
  const limit = Math.max(0, Number(structureClearanceM) || 0);
  const marginCm = Math.round((limit - vehicle) * 100);

  if (marginCm <= 0) {
    return { allowed: false, marginCm, warningLevel: 'blocked' };
  }
  if (marginCm < 15) {
    return { allowed: true, marginCm, warningLevel: 'tight' };
  }
  return { allowed: true, marginCm, warningLevel: 'safe' };
}
