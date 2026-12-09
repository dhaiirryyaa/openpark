"""
OpenPark - Parking Lot Peak Overflow Risk Predictor
Estimates minutes remaining to saturation and risk tier from net arrival flow.
"""

from typing import Dict, Any


def predict_peak_overflow_risk(
    occupancy_pct: float,
    arrival_rate_per_hr: float,
    departure_rate_per_hr: float,
    total_bays: int,
) -> Dict[str, Any]:
    """
    Predicts overflow saturation timing and risk level for a parking facility.
    """
    bays = max(0, int(total_bays or 0))
    occ = max(0.0, min(100.0, float(occupancy_pct or 0.0)))
    if bays == 0:
        return {
            "remaining_bays": 0,
            "net_fill_per_hr": 0.0,
            "minutes_to_full": 0.0,
            "risk_tier": "critical",
        }

    occupied = int(round((occ / 100.0) * bays))
    remaining = max(0, bays - occupied)
    net_rate = round(float(arrival_rate_per_hr or 0.0) - float(departure_rate_per_hr or 0.0), 2)

    if remaining == 0:
        return {
            "remaining_bays": 0,
            "net_fill_per_hr": net_rate,
            "minutes_to_full": 0.0,
            "risk_tier": "critical",
        }

    if net_rate <= 0:
        return {
            "remaining_bays": remaining,
            "net_fill_per_hr": net_rate,
            "minutes_to_full": None,
            "risk_tier": "normal" if occ < 80.0 else "elevated",
        }

    minutes_to_full = round((remaining / net_rate) * 60.0, 1)
    if occ >= 90.0 or minutes_to_full <= 20.0:
        risk_tier = "critical"
    elif occ >= 75.0 or minutes_to_full <= 60.0:
        risk_tier = "elevated"
    else:
        risk_tier = "normal"

    return {
        "remaining_bays": remaining,
        "net_fill_per_hr": net_rate,
        "minutes_to_full": minutes_to_full,
        "risk_tier": risk_tier,
    }
