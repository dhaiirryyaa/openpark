"""
Validator for Split-Invoice Settlement Requests.
"""

from typing import Dict, Any, Tuple


def validate_split_invoice_payload(payload: Dict[str, Any]) -> Tuple[bool, str]:
    if not isinstance(payload, dict):
        return False, "Payload must be a dictionary"
    ref = str(payload.get("booking_ref", "")).strip()
    if not ref:
        return False, "booking_ref is required"
    total = payload.get("total_inr")
    if total is None or not isinstance(total, (int, float)) or total < 0:
        return False, "total_inr must be non-negative"
    return True, ""
