export interface RouteCoord {
  lat: number;
  lon: number;
}

export interface CachedRouteEntry<TRoute = unknown> {
  data: TRoute;
  cachedAt: number;
}

export class OfflineRouteCache<TRoute = unknown> {
  private readonly cacheKey = 'openpark_cached_routes_v1';

  save(origin: RouteCoord, dest: RouteCoord, routeData: TRoute): void {
    try {
      const key = `${origin.lat.toFixed(3)},${origin.lon.toFixed(3)}_${dest.lat.toFixed(3)},${dest.lon.toFixed(3)}`;
      const existing = JSON.parse(localStorage.getItem(this.cacheKey) || '{}') as Record<
        string,
        CachedRouteEntry<TRoute>
      >;
      existing[key] = { data: routeData, cachedAt: Date.now() };
      localStorage.setItem(this.cacheKey, JSON.stringify(existing));
    } catch {
      // Ignore storage quota or serialization issues
    }
  }
}
