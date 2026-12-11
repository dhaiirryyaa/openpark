/**
 * OpenPark - Dynamic Parking Surge Badge Formatter
 * Converts tariff surge multipliers into readable badge copy and tone indicators.
 */

/**
 * Format surge multiplier for parking facility cards.
 * @param {number} multiplier
 * @returns {{ label: string, tone: 'mint'|'amber'|'red', isSurge: boolean }}
 */
export function formatSurgeBadge(multiplier = 1.0) {
  const factor = Math.max(0.5, Number(multiplier) || 1.0);
  if (factor >= 1.5) {
    return { label: `${factor.toFixed(2).replace(/\.00$/, '')}x High Demand`, tone: 'red', isSurge: true };
  }
  if (factor > 1.05) {
    return { label: `${factor.toFixed(2).replace(/0$/, '').replace(/\.$/, '')}x Peak`, tone: 'amber', isSurge: true };
  }
  return { label: 'Standard Rate', tone: 'mint', isSurge: false };
}
