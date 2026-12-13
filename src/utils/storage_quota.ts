export interface StorageQuotaEstimate {
  usageMb: number;
  quotaMb: number;
}

export async function estimateStorageQuota(): Promise<StorageQuotaEstimate> {
  if (typeof navigator !== 'undefined' && navigator.storage && navigator.storage.estimate) {
    const est = await navigator.storage.estimate();
    return {
      usageMb: Math.round((est.usage || 0) / (1024 * 1024)),
      quotaMb: Math.round((est.quota || 0) / (1024 * 1024)),
    };
  }
  return { usageMb: 0, quotaMb: 0 };
}
