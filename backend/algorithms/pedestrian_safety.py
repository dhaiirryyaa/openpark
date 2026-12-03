"""
OpenPark - Indoor Pedestrian Crosswalk Collision Risk Scorer
Evaluates proximity and closing speed between vehicles and pedestrians in enclosed ramps.
"""

from typing import Dict, Any


def score_pedestrian_risk(
    vehicle_speed_kmh: float,
    distance_meters: float,
    pedestrians_detected: int = 1,
) -> Dict[str, Any]:
    """
    Computes collision risk score in [0.0, 1.0] based on braking margin.
    """
    speed_ms = max(0.0, float(vehicle_speed_kmh)) / 3.6
    dist = max(0.1, float(distance_meters))
    peds = max(0, int(pedestrians_detected))

    if peds == 0 or speed_ms <= 0.1:
        return {"risk_score": 0.0, "alert_tier": "clear", "time_to_impact_sec": 99.9}

    tti = round(dist / speed_ms, 2)
    raw_risk = min(1.0, max(0.0, (3.2 - tti) / 2.7))
    crowd_boost = min(0.15, (peds - 1) * 0.04)
    risk = round(min(1.0, raw_risk + crowd_boost), 3)

    alert_tier = "critical" if risk >= 0.7 else ("caution" if risk >= 0.35 else "clear")
    return {
        "risk_score": risk,
        "alert_tier": alert_tier,
        "time_to_impact_sec": tti,
    }
