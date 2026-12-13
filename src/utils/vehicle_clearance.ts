/**
 * OpenPark - Vehicle Dimension Clearance Checker
 * Verifies whether a vehicle fits safely inside a covered garage or mechanical stacker bay.
 */

export interface VehicleDimensions {
  heightM?: number;
  widthM?: number;
  weightKg?: number;
}

export interface BayClearanceLimits {
  maxHeightM?: number;
  maxWidthM?: number;
  maxWeightKg?: number;
}

export interface VehicleClearanceResult {
  fits: boolean;
  minHeightMarginM: number;
  reason: string;
}

export function checkVehicleClearance(
  vehicle: VehicleDimensions | null | undefined,
  bayLimits: BayClearanceLimits | null | undefined
): VehicleClearanceResult {
  const vH = Number(vehicle?.heightM || 1.6);
  const vW = Number(vehicle?.widthM || 1.85);
  const vWt = Number(vehicle?.weightKg || 1600);

  const lH = Number(bayLimits?.maxHeightM || 2.1);
  const lW = Number(bayLimits?.maxWidthM || 2.2);
  const lWt = Number(bayLimits?.maxWeightKg || 2500);

  const margin = Number((lH - vH).toFixed(2));
  if (vH > lH) {
    return { fits: false, minHeightMarginM: margin, reason: 'Exceeds headroom height limit' };
  }
  if (vW > lW) {
    return { fits: false, minHeightMarginM: margin, reason: 'Exceeds bay width limit' };
  }
  if (vWt > lWt) {
    return { fits: false, minHeightMarginM: margin, reason: 'Exceeds lift weight capacity' };
  }
  return {
    fits: true,
    minHeightMarginM: margin,
    reason: 'Clearance verified',
  };
}
