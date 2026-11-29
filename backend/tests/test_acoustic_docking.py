"""
Unit tests for vehicle steering smoothness and acoustic docking distance.
"""

import pytest
from backend.algorithms.steering_smoothness import calculate_steering_smoothness
from backend.algorithms.acoustic_docking import calculate_acoustic_clearance


def test_calculate_steering_smoothness():
    # Gentle docking maneuver
    headings = [10.0, 11.5, 13.0, 14.5, 16.0]
    res = calculate_steering_smoothness(headings, dt_seconds=1.0)
    assert res["smoothness_score"] > 80.0
    assert res["is_abrupt"] is False

    # Abrupt maneuver with sudden direction changes
    erratic = [0.0, 80.0, 10.0, 95.0]
    bad_res = calculate_steering_smoothness(erratic, dt_seconds=0.5)
    assert bad_res["smoothness_score"] < 50.0
    assert bad_res["is_abrupt"] is True


def test_calculate_acoustic_clearance():
    # 2900 us at 25C corresponds to ~0.50m roundtrip
    res = calculate_acoustic_clearance(time_of_flight_us=2900.0, ambient_temp_celsius=25.0)
    assert 0.40 <= res["clearance_meters"] <= 0.60
    assert 40.0 <= res["clearance_cm"] <= 60.0
    assert res["alarm_level"] == "warning"

    # Close obstacle
    critical = calculate_acoustic_clearance(time_of_flight_us=1000.0)
    assert critical["alarm_level"] == "critical"
