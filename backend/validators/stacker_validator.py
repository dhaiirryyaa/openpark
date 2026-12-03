"""
Validator for Hydraulic Puzzle Stacker Telemetry Payloads.
"""

from typing import Dict, Any, Tuple


def validate_stacker_payload(payload: Dict[str, Any]) -> Tuple[bool, str]:
    if not isinstance(payload, dict):
        return False, "Payload must be a dictionary"
    stacker_id = str(payload.get("stacker_id", "")).strip()
    if not stacker_id:
        return False, "stacker_id is required"
    tier = payload.get("target_tier")
    if not isinstance(tier, int) or tier < 0 or tier > 12:
        return False, "target_tier must be an integer in [0, 12]"
    return True, ""
