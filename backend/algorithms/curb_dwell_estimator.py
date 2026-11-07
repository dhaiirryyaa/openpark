"""
OpenPark - Curbside Dwell Time and Turnaround Rate Estimator
Estimates average vehicle dwell duration and expected bay turnover per hour.
"""

from typing import Dict, Any, List


def estimate_curb_dwell(dwell_minutes_list: List[float]) -> Dict[str, Any]:
    """
    Computes mean dwell time (minutes) and estimated hourly turnover per bay.
    """
    valid = [max(1.0, float(x)) for x in (dwell_minutes_list or []) if x is not None and float(x) > 0]
    if not valid:
        return {"mean_dwell_min": 0.0, "hourly_turnover_per_bay": 0.0, "sample_count": 0}

    mean_dwell = round(sum(valid) / len(valid), 1)
    turnover = round(60.0 / mean_dwell, 2)
    return {
        "mean_dwell_min": mean_dwell,
        "hourly_turnover_per_bay": turnover,
        "sample_count": len(valid),
    }
