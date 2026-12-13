export interface GstBreakdown {
  base: number;
  tax: number;
  total: number;
}

export function formatINR(amount: number, includeSymbol = true): string {
  const num = Number(amount) || 0;
  const formatted = num.toLocaleString('en-IN', { maximumFractionDigits: 2 });
  return includeSymbol ? `₹${formatted}` : formatted;
}

export function calculateGST(baseRate: number, gstPercent = 18): GstBreakdown {
  const tax = (baseRate * gstPercent) / 100;
  return { base: baseRate, tax, total: baseRate + tax };
}
