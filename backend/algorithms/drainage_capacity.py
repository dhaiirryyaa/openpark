"""
OpenPark - Open-Lot Rainwater Runoff & Flooding Risk Estimator
Assesses storm-drainage safety for uncovered ground parking pockets during monsoon bursts.
"""

from typing import Dict, Any


def evaluate_lot_drainage_risk(
    rainfall_mm_per_hr: float,
    permeability_coeff: float = 0.45,
    elevation_offset_m: float = 0.2,
) -> Dict[str, Any]:
    """
    Determines standing-water flooding risk for uncovered surface parking lots.
    Higher permeability and elevation reduce waterlogging severity.
    """
    rain = max(0.0, float(rainfall_mm_per_hr))
    perm = min(1.0, max(0.05, float(permeability_coeff)))
    elev = float(elevation_offset_m)

    runoff_index = round((rain * (1.0 - perm)) / max(0.2, 1.0 + elev), 2)
    if runoff_index >= 25.0 or elev < -0.5:
        flood_risk = "high"
    elif runoff_index >= 10.0:
        flood_risk = "moderate"
    else:
        flood_risk = "low"

    return {
        "runoff_index": runoff_index,
        "flood_risk": flood_risk,
        "safe_for_low_clearance": flood_risk == "low",
    }
