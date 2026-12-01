"""
Validator for EV Charger Load-Balancing Queue Payloads.
"""

from typing import Dict, Any, Tuple


def validate_ev_queue_payload(payload: Dict[str, Any]) -> Tuple[bool, str]:
    if not isinstance(payload, dict):
        return False, "Payload must be a dictionary"
    bay_id = str(payload.get("bay_id", "")).strip()
    if not bay_id:
        return False, "bay_id is required"
    grid_kw = payload.get("grid_limit_kw")
    if grid_kw is None or not isinstance(grid_kw, (int, float)) or grid_kw <= 0:
        return False, "grid_limit_kw must be a positive number"
    queued = payload.get("queued_vehicles", 0)
    if not isinstance(queued, int) or queued < 0:
        return False, "queued_vehicles must be a non-negative integer"
    return True, ""
