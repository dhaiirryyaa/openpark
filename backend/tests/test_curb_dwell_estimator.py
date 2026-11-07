"""
Unit tests for curbside dwell time and turnaround rate estimator.
"""

from backend.algorithms.curb_dwell_estimator import estimate_curb_dwell


def test_estimate_curb_dwell():
    res = estimate_curb_dwell([15.0, 25.0, 20.0])
    assert res["sample_count"] == 3
    assert res["mean_dwell_min"] == 20.0
    assert res["hourly_turnover_per_bay"] == 3.0


def test_estimate_curb_dwell_empty():
    empty = estimate_curb_dwell([])
    assert empty["sample_count"] == 0
    assert empty["mean_dwell_min"] == 0.0
