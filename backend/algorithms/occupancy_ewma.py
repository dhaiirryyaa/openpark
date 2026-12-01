"""
OpenPark - Exponentially Weighted Moving Average (EWMA) Occupancy Smoother
Filters noisy loop detector and ultrasonic bay occupancy counts into stable metrics.
"""

from typing import List, Dict, Any


def smooth_occupancy_ewma(
    observations: List[float],
    alpha: float = 0.35,
) -> Dict[str, Any]:
    """
    Applies EWMA smoothing: S_t = alpha * x_t + (1 - alpha) * S_{t-1}.
    Returns the final smoothed occupancy count and full series.
    """
    if not observations:
        return {"smoothed_current": 0.0, "series": [], "delta": 0.0}

    a = min(1.0, max(0.01, float(alpha)))
    series: List[float] = [round(float(observations[0]), 2)]

    for obs in observations[1:]:
        prev = series[-1]
        val = a * float(obs) + (1.0 - a) * prev
        series.append(round(val, 2))

    delta = round(series[-1] - series[0], 2)
    return {
        "smoothed_current": series[-1],
        "series": series,
        "delta": delta,
    }
