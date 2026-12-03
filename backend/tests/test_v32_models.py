"""
Unit tests for v3.2.0 stacker cycle, pedestrian alert, and split invoice models.
"""

from backend.models import StackerCycleModel, PedestrianAlertModel, SplitInvoiceModel


def test_stacker_cycle_model():
    m = StackerCycleModel(stacker_id="STK-02", target_tier=2, horizontal_shifts=1, estimated_seconds=27.3)
    assert m.stacker_id == "STK-02"
    assert m.target_tier == 2


def test_pedestrian_alert_model():
    m = PedestrianAlertModel(zone_id="B2-CROSS", vehicle_speed_kmh=12.0, distance_meters=6.0, risk_score=0.52, alert_tier="caution")
    assert m.alert_tier == "caution"


def test_split_invoice_model():
    m = SplitInvoiceModel(booking_ref="OP-881", total_inr=200.0, corporate_due_inr=150.0, driver_due_inr=50.0)
    assert m.fully_covered is False
