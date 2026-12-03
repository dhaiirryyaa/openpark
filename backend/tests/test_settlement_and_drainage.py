"""
Unit tests for split settlement calculator and open-lot drainage capacity estimator.
"""

from backend.algorithms.split_settlement import calculate_split_settlement
from backend.algorithms.drainage_capacity import evaluate_lot_drainage_risk


def test_split_settlement():
    covered = calculate_split_settlement(total_amount_inr=100.0, corporate_cap_inr=150.0, corporate_share_pct=1.0)
    assert covered["corporate_due_inr"] == 100.0
    assert covered["driver_due_inr"] == 0.0
    assert covered["fully_covered"] is True

    partial = calculate_split_settlement(total_amount_inr=300.0, corporate_cap_inr=150.0, corporate_share_pct=0.8)
    assert partial["corporate_due_inr"] == 150.0
    assert partial["driver_due_inr"] == 150.0
    assert partial["fully_covered"] is False


def test_lot_drainage_risk():
    dry = evaluate_lot_drainage_risk(rainfall_mm_per_hr=2.0, permeability_coeff=0.6, elevation_offset_m=0.5)
    assert dry["flood_risk"] == "low"
    assert dry["safe_for_low_clearance"] is True

    monsoon = evaluate_lot_drainage_risk(rainfall_mm_per_hr=85.0, permeability_coeff=0.1, elevation_offset_m=0.0)
    assert monsoon["flood_risk"] == "high"
    assert monsoon["safe_for_low_clearance"] is False
