"""
Unit tests for loading zone forecaster & RF attenuation models.
"""

import pytest
from backend.algorithms.loading_zone_forecaster import forecast_loading_bay_availability
from backend.algorithms.rf_attenuation import estimate_underground_rf_path_loss


def test_forecast_loading_bay():
    res = forecast_loading_bay_availability(arrival_rate_per_hour=4.0, mean_stay_minutes=15.0, bay_capacity=2)
    assert 0.0 < res["utilization"] <= 1.0
    assert 0.0 < res["availability_prob"] <= 1.0
    assert res["expected_queue_wait_min"] >= 0.0

    # Invalid input edge cases
    empty = forecast_loading_bay_availability(arrival_rate_per_hour=0, mean_stay_minutes=0, bay_capacity=0)
    assert empty["availability_prob"] == 1.0


def test_estimate_rf_path_loss():
    res = estimate_underground_rf_path_loss(distance_meters=10.0, floor_barrier_count=2)
    assert res["total_path_loss_db"] > 40.0
    assert res["estimated_rssi_dbm"] < -40.0
    assert res["link_quality"] in ("excellent", "good", "poor", "lost")
    assert res["floor_barriers"] == 2
