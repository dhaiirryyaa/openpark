/**
 * OpenPark - Smooth Map Camera Pitch Clamp Interpolator
 * Clamps MapLibre camera pitch within ergonomic bounds based on zoom depth.
 */

/**
 * Compute clamped pitch degrees for current map zoom level.
 * @param {number} requestedPitch - Target tilt angle in degrees
 * @param {number} zoom - Current map zoom
 * @returns {number} Clamped pitch angle
 */
export function clampMapPitch(requestedPitch = 30, zoom = 15.5) {
  const maxAllowed = zoom < 12 ? 25 : zoom < 14.5 ? 45 : 60;
  const pitch = Number(requestedPitch) || 0;
  return Math.max(0, Math.min(maxAllowed, Math.round(pitch)));
}
