"""
Validator for Indoor Pedestrian Alert Payloads.
"""

from typing import Dict, Any, Tuple


def validate_pedestrian_alert_payload(payload: Dict[str, Any]) -> Tuple[bool, str]:
    if not isinstance(payload, dict):
        return False, "Payload must be a dictionary"
    zone_id = str(payload.get("zone_id", "")).strip()
    if not zone_id:
        return False, "zone_id is required"
    dist = payload.get("distance_meters")
    if dist is None or not isinstance(dist, (int, float)) or dist <= 0:
        return False, "distance_meters must be positive"
    return True, ""
