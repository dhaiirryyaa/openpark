export interface BoundingBox {
  minLat: number;
  maxLat: number;
  minLon: number;
  maxLon: number;
}

export function expandBoundingBox(bbox: BoundingBox, marginKm = 0.5): BoundingBox {
  const deltaLat = marginKm / 111.0;
  const deltaLon = marginKm / (111.0 * Math.cos((bbox.minLat * Math.PI) / 180.0));
  return {
    minLat: bbox.minLat - deltaLat,
    maxLat: bbox.maxLat + deltaLat,
    minLon: bbox.minLon - deltaLon,
    maxLon: bbox.maxLon + deltaLon,
  };
}
