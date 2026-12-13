/**
 * OpenPark - Parking Zone Tariff Formatter Helper
 * Formats hourly and day-pass INR rates consistently for cards and drawers.
 */

export function formatHourlyTariff(rawRate: number | string = 40, currency = '₹'): string {
  const num = parseInt(String(rawRate).replace(/[^0-9]/g, ''), 10);
  if (!Number.isFinite(num) || num <= 0) {
    return 'Free';
  }
  return `${currency}${num}/hr`;
}
