"""
Unit tests for v3.2.0 stacker, pedestrian alert, and split invoice validators.
"""

from backend.validators.stacker_validator import validate_stacker_payload
from backend.validators.pedestrian_alert_validator import validate_pedestrian_alert_payload
from backend.validators.split_invoice_validator import validate_split_invoice_payload


def test_validate_stacker_payload():
    ok, err = validate_stacker_payload({"stacker_id": "STK-01", "target_tier": 3})
    assert ok is True and err == ""
    bad, _ = validate_stacker_payload({"stacker_id": "STK-01", "target_tier": 20})
    assert bad is False


def test_validate_pedestrian_alert_payload():
    ok, err = validate_pedestrian_alert_payload({"zone_id": "RAMP-B1", "distance_meters": 5.5})
    assert ok is True and err == ""
    bad, _ = validate_pedestrian_alert_payload({"zone_id": "RAMP-B1", "distance_meters": -2.0})
    assert bad is False


def test_validate_split_invoice_payload():
    ok, err = validate_split_invoice_payload({"booking_ref": "OP-9912", "total_inr": 120.0})
    assert ok is True and err == ""
    bad, _ = validate_split_invoice_payload({"booking_ref": "", "total_inr": 120.0})
    assert bad is False
