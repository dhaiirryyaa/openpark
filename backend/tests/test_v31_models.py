"""
Unit tests for v3.1.0 EV queue, ventilation, and ANPR Pydantic models.
"""

from backend.models import EVQueueStateModel, VentilationMetricModel, ANPRConfidenceModel


def test_ev_queue_state_model():
    m = EVQueueStateModel(lot_id=148, bay_id="EV-03", queued_vehicles=1, grid_limit_kw=120.0, estimated_wait_min=14)
    assert m.lot_id == 148
    assert m.bay_id == "EV-03"


def test_ventilation_metric_model():
    m = VentilationMetricModel(zone_id="B1-Core", co_ppm=18.0, co2_ppm=900.0, fan_duty_pct=20)
    assert m.air_status == "nominal"
    assert m.fan_duty_pct == 20


def test_anpr_confidence_model():
    m = ANPRConfidenceModel(camera_id="CAM-NORTH", raw_ocr_confidence=0.91, adjusted_confidence=0.88)
    assert m.requires_fallback is False
