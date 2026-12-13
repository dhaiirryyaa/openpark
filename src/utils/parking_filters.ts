export interface ParkingFilterCriteria {
  evOnly?: boolean;
  coveredOnly?: boolean;
  maxPrice?: number;
  minFreeBays?: number;
}

export interface FilterableParkingLot {
  has_ev?: boolean;
  is_covered?: boolean;
  price_hourly?: number;
  free_spots?: number;
}

export function filterParkingLots<T extends FilterableParkingLot>(
  lots: readonly T[],
  criteria: ParkingFilterCriteria = {}
): T[] {
  return lots.filter((lot) => {
    if (criteria.evOnly && !lot.has_ev) return false;
    if (criteria.coveredOnly && !lot.is_covered) return false;
    if (criteria.maxPrice && (lot.price_hourly || 0) > criteria.maxPrice) return false;
    if (criteria.minFreeBays && (lot.free_spots || 0) < criteria.minFreeBays) return false;
    return true;
  });
}
