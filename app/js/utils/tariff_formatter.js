/**
 * OpenPark - Parking Zone Tariff Formatter Helper
 * Formats hourly and day-pass INR rates consistently for cards and drawers.
 */

/**
 * Format an hourly parking rate value for display.
 * @param {number|string} rawRate - Numeric rate or string (e.g. 40 or "₹40/hr")
 * @param {string} currency - Currency symbol
 * @returns {string} Formatted rate string
 */
export function formatHourlyTariff(rawRate = 40, currency = '₹') {
  const num = parseInt(String(rawRate).replace(/[^0-9]/g, ''), 10);
  if (!Number.isFinite(num) || num <= 0) {
    return 'Free';
  }
  return `${currency}${num}/hr`;
}
