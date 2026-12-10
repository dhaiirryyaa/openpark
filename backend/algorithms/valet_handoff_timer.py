"""
OpenPark - Valet Key-to-Curb Retrieval Timer Estimator
Models multi-basement elevator travel, bay walk time, and queue delay for valet handoffs.
"""

from typing import Dict, Any


def estimate_valet_retrieval_seconds(
    basement_floors: int,
    walking_distance_m: float,
    queue_depth: int = 0,
) -> Dict[str, Any]:
    """
    Estimates valet car retrieval duration in seconds and SLA tier.
    """
    floors = max(0, int(basement_floors or 0))
    walk_m = max(0.0, float(walking_distance_m or 0.0))
    queue = max(0, int(queue_depth or 0))

    elevator_sec = floors * 14
    walk_sec = round(walk_m / 1.35)
    drive_exit_sec = 45 + floors * 18
    queue_sec = queue * 55

    total_seconds = int(elevator_sec + walk_sec + drive_exit_sec + queue_sec)
    if total_seconds <= 180:
        sla_tier = "fast"
    elif total_seconds <= 360:
        sla_tier = "standard"
    else:
        sla_tier = "delayed"

    return {
        "estimated_seconds": total_seconds,
        "estimated_minutes": round(total_seconds / 60.0, 1),
        "sla_tier": sla_tier,
    }
