"""
Validator for Curbside Loading Zone Payloads.
"""

from typing import Dict, Any, Tuple


def validate_loading_zone_payload(payload: Dict[str, Any]) -> Tuple[bool, str]:
    if not isinstance(payload, dict):
        return False, "Payload must be a dictionary"
    if "zone_id" not in payload or not str(payload["zone_id"]).strip():
        return False, "zone_id is required"
    capacity = payload.get("bay_capacity", 2)
    if not isinstance(capacity, int) or capacity <= 0 or capacity > 20:
        return False, "bay_capacity must be an integer between 1 and 20"
    return True, ""
