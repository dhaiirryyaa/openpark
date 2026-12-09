"""
Unit tests for parking lot peak overflow risk predictor.
"""

from backend.algorithms.peak_overflow_predictor import predict_peak_overflow_risk


def test_predict_peak_overflow_critical_saturation():
    res = predict_peak_overflow_risk(
        occupancy_pct=90.0,
        arrival_rate_per_hr=45.0,
        departure_rate_per_hr=15.0,
        total_bays=100,
    )
    assert res["remaining_bays"] == 10
    assert res["net_fill_per_hr"] == 30.0
    assert res["minutes_to_full"] == 20.0
    assert res["risk_tier"] == "critical"


def test_predict_peak_overflow_draining_lot():
    res = predict_peak_overflow_risk(
        occupancy_pct=50.0,
        arrival_rate_per_hr=10.0,
        departure_rate_per_hr=22.0,
        total_bays=80,
    )
    assert res["remaining_bays"] == 40
    assert res["net_fill_per_hr"] == -12.0
    assert res["minutes_to_full"] is None
    assert res["risk_tier"] == "normal"


def test_predict_peak_overflow_zero_bays():
    res = predict_peak_overflow_risk(0.0, 5.0, 0.0, 0)
    assert res["remaining_bays"] == 0
    assert res["risk_tier"] == "critical"
