/**
 * OpenPark - Vehicle Dimension Clearance Checker
 * Verifies whether a vehicle fits safely inside a covered garage or mechanical stacker bay.
 */

/**
 * Evaluate physical clearance margins in meters.
 * @param {{ heightM: number, widthM: number, weightKg: number }} vehicle
 * @param {{ maxHeightM: number, maxWidthM: number, maxWeightKg: number }} bayLimits
 * @returns {{ fits: boolean, minHeightMarginM: number, reason: string }}
 */
export function checkVehicleClearance(vehicle, bayLimits) {
  const vH = Number(vehicle?.heightM || 1.6);
  const vW = Number(vehicle?.widthM || 1.85);
  const vWt = Number(vehicle?.weightKg || 1600);

  const lH = Number(bayLimits?.maxHeightM || 2.1);
  const lW = Number(bayLimits?.maxWidthM || 2.2);
  const lWt = Number(bayLimits?.maxWeightKg || 2500);

  if (vH > lH) {
    return { fits: false, minHeightMarginM: Number((lH - vH).toFixed(2)), reason: 'Exceeds headroom height limit' };
  }
  if (vW > lW) {
    return { fits: false, minHeightMarginM: Number((lH - vH).toFixed(2)), reason: 'Exceeds bay width limit' };
  }
  if (vWt > lWt) {
    return { fits: false, minHeightMarginM: Number((lH - vH).toFixed(2)), reason: 'Exceeds lift weight capacity' };
  }
  return {
    fits: true,
    minHeightMarginM: Number((lH - vH).toFixed(2)),
    reason: 'Clearance verified'
  };
}
