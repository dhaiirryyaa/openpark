"""
Unit tests for hydraulic puzzle stacker and indoor pedestrian crosswalk safety scorer.
"""

from backend.algorithms.hydraulic_stacker import estimate_stacker_cycle_seconds
from backend.algorithms.pedestrian_safety import score_pedestrian_risk


def test_hydraulic_stacker_cycle():
    ground = estimate_stacker_cycle_seconds(target_tier=0)
    assert ground["priority_tier"] == "express"
    assert ground["horizontal_shifts"] == 0

    upper = estimate_stacker_cycle_seconds(target_tier=4, horizontal_shifts=2)
    assert upper["estimated_seconds"] > 25.0
    assert upper["priority_tier"] == "standard"


def test_pedestrian_safety_risk():
    clear = score_pedestrian_risk(vehicle_speed_kmh=0.0, distance_meters=10.0, pedestrians_detected=1)
    assert clear["alert_tier"] == "clear"
    assert clear["risk_score"] == 0.0

    crit = score_pedestrian_risk(vehicle_speed_kmh=18.0, distance_meters=4.0, pedestrians_detected=2)
    assert crit["alert_tier"] == "critical"
    assert crit["risk_score"] >= 0.7
