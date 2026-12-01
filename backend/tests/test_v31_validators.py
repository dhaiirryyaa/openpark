"""
Unit tests for v3.1.0 EV queue, ventilation, and ANPR validators.
"""

from backend.validators.ev_queue_validator import validate_ev_queue_payload
from backend.validators.ventilation_validator import validate_ventilation_payload
from backend.validators.anpr_validator import validate_anpr_payload


def test_validate_ev_queue_payload():
    ok, err = validate_ev_queue_payload({"bay_id": "EV-01", "grid_limit_kw": 120.0, "queued_vehicles": 2})
    assert ok is True and err == ""
    bad, _ = validate_ev_queue_payload({"bay_id": "", "grid_limit_kw": -5})
    assert bad is False


def test_validate_ventilation_payload():
    ok, err = validate_ventilation_payload({"zone_id": "B2-West", "co_ppm": 12.5, "co2_ppm": 850})
    assert ok is True and err == ""
    bad, _ = validate_ventilation_payload({"zone_id": "B2", "co_ppm": 10, "co2_ppm": 100})
    assert bad is False


def test_validate_anpr_payload():
    ok, err = validate_anpr_payload({"camera_id": "CAM-GATE-1", "raw_ocr_confidence": 0.92})
    assert ok is True and err == ""
    bad, _ = validate_anpr_payload({"camera_id": "CAM-1", "raw_ocr_confidence": 1.5})
    assert bad is False
