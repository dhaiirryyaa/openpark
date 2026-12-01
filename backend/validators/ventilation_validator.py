"""
Validator for Underground Garage Ventilation Telemetry Payloads.
"""

from typing import Dict, Any, Tuple


def validate_ventilation_payload(payload: Dict[str, Any]) -> Tuple[bool, str]:
    if not isinstance(payload, dict):
        return False, "Payload must be a dictionary"
    zone_id = str(payload.get("zone_id", "")).strip()
    if not zone_id:
        return False, "zone_id is required"
    co_ppm = payload.get("co_ppm")
    if co_ppm is None or not isinstance(co_ppm, (int, float)) or co_ppm < 0:
        return False, "co_ppm must be non-negative"
    co2_ppm = payload.get("co2_ppm")
    if co2_ppm is None or not isinstance(co2_ppm, (int, float)) or co2_ppm < 300:
        return False, "co2_ppm must be >= 300 ppm"
    return True, ""
