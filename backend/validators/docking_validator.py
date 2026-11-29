"""
Validator for Ultrasonic Sensor Docking Packets.
"""

from typing import Dict, Any, Tuple


def validate_docking_payload(payload: Dict[str, Any]) -> Tuple[bool, str]:
    if not isinstance(payload, dict):
        return False, "Payload must be a dictionary"
    if "sensor_id" not in payload or not str(payload["sensor_id"]).strip():
        return False, "sensor_id is required"
    tof = payload.get("time_of_flight_us")
    if tof is None or not isinstance(tof, (int, float)) or tof < 0:
        return False, "time_of_flight_us must be a non-negative number"
    return True, ""
