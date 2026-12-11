"""
Unit tests for overnight zone permit validator and surcharge calculator.
"""

from backend.algorithms.overnight_permit_validator import evaluate_overnight_permit


def test_overnight_commercial_standard():
    res = evaluate_overnight_permit(entry_hour=22, planned_hours=8.0, zone_type="commercial")
    assert res["overnight_allowed"] is True
    assert res["requires_permit"] is False
    assert res["multiplier"] == 1.0


def test_overnight_residential_surcharge():
    res = evaluate_overnight_permit(entry_hour=21, planned_hours=9.0, zone_type="residential")
    assert res["overnight_allowed"] is True
    assert res["requires_permit"] is True
    assert res["multiplier"] == 1.25


def test_overnight_restricted_blocked():
    res = evaluate_overnight_permit(entry_hour=23, planned_hours=4.0, zone_type="restricted")
    assert res["overnight_allowed"] is False
    assert res["requires_permit"] is True
