"""
Unit tests for EV charger load-balancer and occupancy EWMA algorithms.
"""

from backend.algorithms.ev_load_balancer import balance_ev_charger_power
from backend.algorithms.occupancy_ewma import smooth_occupancy_ewma


def test_ev_load_balancer():
    sessions = [
        {"bay_id": "EV-01", "max_accept_kw": 60.0, "priority_weight": 1.2},
        {"bay_id": "EV-02", "max_accept_kw": 22.0, "priority_weight": 1.0},
    ]
    res = balance_ev_charger_power(total_grid_kw=80.0, active_sessions=sessions)
    assert len(res["allocations"]) == 2
    assert res["allocated_kw"] <= 80.0
    assert 0.0 < res["utilization"] <= 1.0

    empty = balance_ev_charger_power(total_grid_kw=80.0, active_sessions=[])
    assert empty["allocated_kw"] == 0.0


def test_occupancy_ewma():
    res = smooth_occupancy_ewma([40, 42, 48, 50], alpha=0.5)
    assert len(res["series"]) == 4
    assert 40.0 < res["smoothed_current"] < 50.0
    assert res["delta"] > 0

    empty = smooth_occupancy_ewma([])
    assert empty["smoothed_current"] == 0.0
