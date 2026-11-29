"""
OpenPark - Vehicle Steering Angle Jerk & Smoothness Scorer
Analyzes angular velocity and acceleration variance during tight parking bay docking maneuvers.
"""

from typing import List, Dict, Any


def calculate_steering_smoothness(
    heading_readings: List[float],
    dt_seconds: float = 1.0
) -> Dict[str, Any]:
    """
    Evaluates steering smoothness score [0..100] based on angular jerk.
    Higher score indicates smooth, controlled bay docking.
    """
    if len(heading_readings) < 3 or dt_seconds <= 0:
        return {"smoothness_score": 100.0, "max_angular_jerk": 0.0, "is_abrupt": False}

    # Angular rate (omega) in deg/s
    omegas = []
    for i in range(1, len(heading_readings)):
        diff = heading_readings[i] - heading_readings[i - 1]
        diff = (diff + 180.0) % 360.0 - 180.0
        omegas.append(diff / dt_seconds)

    # Angular jerk (alpha_dot) in deg/s^2
    jerks = []
    for i in range(1, len(omegas)):
        jerks.append(abs(omegas[i] - omegas[i - 1]) / dt_seconds)

    max_jerk = max(jerks) if jerks else 0.0
    avg_jerk = sum(jerks) / len(jerks) if jerks else 0.0

    # Score penalty: penalties increase above 15 deg/s^2 jerk
    penalty = min(100.0, (avg_jerk * 2.5) + (max_jerk * 1.0))
    score = max(0.0, min(100.0, round(100.0 - penalty, 1)))

    return {
        "smoothness_score": score,
        "max_angular_jerk": round(max_jerk, 2),
        "is_abrupt": max_jerk > 40.0
    }
