"""
OpenPark - Overnight Zone Permit Validator & Surcharge Calculator
Evaluates overnight stay eligibility and night permit multipliers by facility zone type.
"""

from typing import Dict, Any


def evaluate_overnight_permit(
    entry_hour: int,
    planned_hours: float,
    zone_type: str = "commercial",
) -> Dict[str, Any]:
    """
    Validates overnight parking eligibility and determines any night-permit surcharge.
    """
    hr = int(entry_hour or 0) % 24
    hours = max(0.0, float(planned_hours or 0.0))
    zone = (zone_type or "commercial").strip().lower()

    stays_past_midnight = (hr + hours) >= 24.0 or hr < 5

    if zone == "restricted":
        allowed = not stays_past_midnight
        return {
            "overnight_allowed": allowed,
            "requires_permit": not allowed,
            "multiplier": 1.0 if allowed else 2.0,
            "reason": "Daytime corridor only" if not allowed else "Standard hours",
        }

    if zone == "residential" and stays_past_midnight and hours >= 4.0:
        return {
            "overnight_allowed": True,
            "requires_permit": True,
            "multiplier": 1.25,
            "reason": "Residential overnight permit surcharge applies",
        }

    return {
        "overnight_allowed": True,
        "requires_permit": False,
        "multiplier": 1.0,
        "reason": "Standard 24/7 facility rate",
    }
