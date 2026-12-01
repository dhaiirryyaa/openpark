"""
OpenPark - Underground Garage Ventilation CO2 & Exhaust Threshold Estimator
Evaluates subterranean air quality and prescribes jet-fan duty cycles.
"""

from typing import Dict, Any


def evaluate_garage_ventilation(
    co_ppm: float,
    co2_ppm: float,
    active_vehicles: int = 0,
) -> Dict[str, Any]:
    """
    Determines ventilation duty tier based on carbon monoxide and carbon dioxide readings.
    Safe CO threshold is <= 25 ppm; warning > 25 ppm; critical > 50 ppm.
    """
    co = max(0.0, float(co_ppm))
    co2 = max(400.0, float(co2_ppm))
    vehicles = max(0, int(active_vehicles))

    if co >= 50.0 or co2 >= 2000.0:
        fan_duty_pct = 100
        air_status = "critical"
    elif co >= 25.0 or co2 >= 1200.0 or vehicles >= 80:
        fan_duty_pct = 65
        air_status = "elevated"
    else:
        fan_duty_pct = 20
        air_status = "nominal"

    return {
        "co_ppm": round(co, 1),
        "co2_ppm": round(co2, 1),
        "fan_duty_pct": fan_duty_pct,
        "air_status": air_status,
    }
