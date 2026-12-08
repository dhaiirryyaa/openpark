"""
OpenPark - Accessible Wheelchair Parking Bay Allocator
Ranks candidate accessible bays by elevator proximity, side-transfer width, and level grade.
"""

from typing import Dict, Any, List, Optional


def allocate_accessible_bay(candidate_bays: List[Dict[str, Any]]) -> Optional[Dict[str, Any]]:
    """
    Selects the best available accessible bay meeting minimum aisle clearance (>= 330 cm).
    """
    eligible = []
    for bay in candidate_bays or []:
        if not bay.get("available", True):
            continue
        width_cm = float(bay.get("aisle_width_cm", 0.0) or 0.0)
        if width_cm < 330.0:
            continue
        dist_m = max(0.0, float(bay.get("elevator_distance_m", 999.0) or 0.0))
        slope_pct = abs(float(bay.get("slope_pct", 0.0) or 0.0))
        score = round(max(0.0, 100.0 - dist_m * 0.8 - slope_pct * 5.0 + min(20.0, (width_cm - 330.0) * 0.25)), 2)
        eligible.append({
            "bay_id": bay["bay_id"],
            "elevator_distance_m": dist_m,
            "aisle_width_cm": width_cm,
            "accessibility_score": score,
        })

    if not eligible:
        return None

    eligible.sort(key=lambda item: (-item["accessibility_score"], item["elevator_distance_m"]))
    return eligible[0]
