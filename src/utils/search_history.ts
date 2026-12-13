export class SearchHistoryLRU {
  private readonly limit: number;
  private readonly key = 'openpark_search_history';

  constructor(limit = 8) {
    this.limit = limit;
  }

  push(query: string): void {
    try {
      const raw = JSON.parse(localStorage.getItem(this.key) || '[]') as unknown;
      const list = Array.isArray(raw) ? raw.filter((q): q is string => typeof q === 'string') : [];
      const next = [query, ...list.filter((q) => q !== query)].slice(0, this.limit);
      localStorage.setItem(this.key, JSON.stringify(next));
    } catch {
      // Ignore localStorage unavailability
    }
  }
}
