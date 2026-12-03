"""
OpenPark - Automated Hydraulic Puzzle Stacker Cycle Time Estimator
Estimates retrieval and lift duration for vertical/horizontal mechanical puzzle parking bays.
"""

from typing import Dict, Any


def estimate_stacker_cycle_seconds(
    target_tier: int,
    horizontal_shifts: int = 1,
    lift_speed_mps: float = 0.25,
    tier_height_m: float = 2.1,
) -> Dict[str, Any]:
    """
    Calculates expected mechanical puzzle cycle time in seconds.
    Tier 0 is ground entry; vertical + horizontal shift + lock settling included.
    """
    tier = max(0, int(target_tier))
    shifts = max(0, int(horizontal_shifts)) if tier > 0 else 0
    speed = max(0.1, float(lift_speed_mps))

    vertical_sec = (tier * tier_height_m) / speed
    horizontal_sec = shifts * 6.5
    safety_lock_sec = 4.0 if tier > 0 else 1.5
    total_sec = round(vertical_sec + horizontal_sec + safety_lock_sec, 1)

    return {
        "target_tier": tier,
        "horizontal_shifts": shifts,
        "estimated_seconds": total_sec,
        "priority_tier": "express" if total_sec <= 25.0 else "standard",
    }
