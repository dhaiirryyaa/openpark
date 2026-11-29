"""
OpenPark - Curbside Loading Zone Occupancy Forecaster
Simulates commercial delivery bay queuing probability using an M/M/c/K queue approximation.
"""

import math
from typing import Dict, Any


def forecast_loading_bay_availability(
    arrival_rate_per_hour: float,
    mean_stay_minutes: float,
    bay_capacity: int = 2
) -> Dict[str, Any]:
    """
    Computes occupancy utilization and probability that a delivery vehicle
    finds an available bay upon arrival.
    """
    if bay_capacity <= 0 or arrival_rate_per_hour < 0 or mean_stay_minutes <= 0:
        return {
            "utilization": 0.0,
            "availability_prob": 1.0,
            "expected_queue_wait_min": 0.0
        }

    service_rate_per_hour = 60.0 / mean_stay_minutes
    traffic_intensity = arrival_rate_per_hour / (bay_capacity * service_rate_per_hour)
    utilization = min(0.999, round(traffic_intensity, 3))

    # Erlang-B blocking probability for loss systems
    a = arrival_rate_per_hour / service_rate_per_hour
    numerator = (a ** bay_capacity) / math.factorial(bay_capacity)
    denominator = sum((a ** k) / math.factorial(k) for k in range(bay_capacity + 1))
    blocking_prob = numerator / denominator if denominator > 0 else 0.0
    availability_prob = max(0.01, min(1.0, round(1.0 - blocking_prob, 3)))

    wait_min = round(max(0.0, (utilization / (1.0 - utilization)) * mean_stay_minutes * 0.25), 1) if utilization < 0.95 else round(mean_stay_minutes * 1.5, 1)

    return {
        "utilization": utilization,
        "availability_prob": availability_prob,
        "expected_queue_wait_min": wait_min
    }
