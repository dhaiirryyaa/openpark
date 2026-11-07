/**
 * OpenPark - Bay Vacancy Status Badge Classifier Helper
 * Maps free bay counts and total capacity into consistent UI status tiers.
 */

/**
 * Classify bay vacancy into UI badge state.
 * @param {number} freeSpots
 * @param {number} capacity
 * @returns {{ label: 'Available'|'Filling up'|'Full', tone: 'mint'|'amber'|'red' }}
 */
export function classifyBayVacancy(freeSpots = 0, capacity = 100) {
  const free = Math.max(0, Number(freeSpots) || 0);
  const cap = Math.max(1, Number(capacity) || 100);
  const ratio = free / cap;

  if (free === 0 || ratio < 0.08) {
    return { label: 'Full', tone: 'red' };
  }
  if (free < 15 || ratio < 0.25) {
    return { label: 'Filling up', tone: 'amber' };
  }
  return { label: 'Available', tone: 'mint' };
}
