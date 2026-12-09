/**
 * OpenPark - EV Charger Connector Availability Formatter
 * Produces concise UI status labels and power ratings for EV-ready lots.
 */

/**
 * Format EV charger connector status for facility badges.
 * @param {number} freeConnectors
 * @param {number} totalConnectors
 * @param {number} maxKw
 * @returns {{ label: string, state: 'ready'|'busy'|'offline', powerTag: string }}
 */
export function formatChargerAvailability(freeConnectors = 0, totalConnectors = 0, maxKw = 60) {
  const total = Math.max(0, Math.floor(Number(totalConnectors) || 0));
  const free = Math.max(0, Math.min(total, Math.floor(Number(freeConnectors) || 0)));
  const kw = Math.max(0, Math.round(Number(maxKw) || 0));
  const powerTag = kw > 0 ? `${kw}kW DC` : 'AC';

  if (total === 0) {
    return { label: 'No EV bays', state: 'offline', powerTag };
  }
  if (free === 0) {
    return { label: `0/${total} chargers free`, state: 'busy', powerTag };
  }
  return { label: `${free}/${total} chargers free`, state: 'ready', powerTag };
}
