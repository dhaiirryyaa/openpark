"""
Unit tests for garage ventilation threshold estimator and ANPR glare adjuster.
"""

from backend.algorithms.garage_ventilation import evaluate_garage_ventilation
from backend.algorithms.anpr_glare_adjuster import adjust_anpr_confidence


def test_garage_ventilation():
    nominal = evaluate_garage_ventilation(co_ppm=10.0, co2_ppm=650.0, active_vehicles=20)
    assert nominal["air_status"] == "nominal"
    assert nominal["fan_duty_pct"] == 20

    crit = evaluate_garage_ventilation(co_ppm=55.0, co2_ppm=1800.0, active_vehicles=110)
    assert crit["air_status"] == "critical"
    assert crit["fan_duty_pct"] == 100


def test_anpr_glare_adjuster():
    clear = adjust_anpr_confidence(raw_ocr_confidence=0.95, lux_level=300.0, glare_index=0.0)
    assert clear["adjusted_confidence"] == 0.95
    assert clear["requires_fallback"] is False

    glare = adjust_anpr_confidence(raw_ocr_confidence=0.82, lux_level=20.0, glare_index=0.6)
    assert glare["adjusted_confidence"] < 0.72
    assert glare["requires_fallback"] is True
