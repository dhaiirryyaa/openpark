/** Safe Storage Manager */
export interface StorageLike {
  getItem(key: string): string | null;
  setItem(key: string, val: string): void;
  removeItem(key: string): void;
}

class MemoryStorage implements StorageLike {
  private readonly store: Record<string, string> = {};

  getItem(key: string): string | null {
    return this.store[key] ?? null;
  }

  setItem(key: string, val: string): void {
    this.store[key] = String(val);
  }

  removeItem(key: string): void {
    delete this.store[key];
  }
}

const safeStorage: StorageLike = (() => {
  try {
    const test = '__test__';
    window.localStorage.setItem(test, test);
    window.localStorage.removeItem(test);
    return window.localStorage;
  } catch {
    return new MemoryStorage();
  }
})();

export default safeStorage;
