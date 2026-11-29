"""
OpenPark - Acoustic Echo Distance Estimation for Tight Bay Docking
Translates ultrasonic microsecond time-of-flight pulses into millimeter clearances
with ambient temperature velocity compensation.
"""

import math
from typing import Dict, Any


def calculate_acoustic_clearance(
    time_of_flight_us: float,
    ambient_temp_celsius: float = 25.0
) -> Dict[str, Any]:
    """
    Calculates obstacle clearance distance in meters.
    Formula: v_sound = 331.3 * sqrt(1 + T / 273.15) m/s
             distance = (v_sound * tof) / 2
    """
    if time_of_flight_us <= 0:
        return {"clearance_meters": 0.0, "clearance_cm": 0.0, "alarm_level": "critical"}

    temp_factor = max(0.0, 1.0 + (ambient_temp_celsius / 273.15))
    speed_of_sound_ms = 331.3 * math.sqrt(temp_factor)

    # Round trip time: divide by 2
    seconds = time_of_flight_us / 1_000_000.0
    distance_m = (speed_of_sound_ms * seconds) / 2.0
    distance_cm = round(distance_m * 100.0, 1)

    alarm_level = "safe" if distance_cm > 100.0 else "warning" if distance_cm > 40.0 else "critical"

    return {
        "clearance_meters": round(distance_m, 3),
        "clearance_cm": distance_cm,
        "sound_speed_ms": round(speed_of_sound_ms, 1),
        "alarm_level": alarm_level
    }
