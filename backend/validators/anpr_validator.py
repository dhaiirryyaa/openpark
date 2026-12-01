"""
Validator for ANPR Camera Frame Confidence Packets.
"""

from typing import Dict, Any, Tuple


def validate_anpr_payload(payload: Dict[str, Any]) -> Tuple[bool, str]:
    if not isinstance(payload, dict):
        return False, "Payload must be a dictionary"
    camera_id = str(payload.get("camera_id", "")).strip()
    if not camera_id:
        return False, "camera_id is required"
    conf = payload.get("raw_ocr_confidence")
    if conf is None or not isinstance(conf, (int, float)) or not (0.0 <= float(conf) <= 1.0):
        return False, "raw_ocr_confidence must be in [0.0, 1.0]"
    return True, ""
