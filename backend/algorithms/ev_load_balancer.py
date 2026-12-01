"""
OpenPark - EV Charger Load-Balancing Queue Dispatcher
Distributes charging capacity across simultaneous EV bays while honoring
station grid limits and active session power demands.
"""

from typing import Dict, Any, List


def balance_ev_charger_power(
    total_grid_kw: float,
    active_sessions: List[Dict[str, Any]],
    min_guarantee_kw: float = 7.4,
) -> Dict[str, Any]:
    """
    Computes dynamic power allocation per EV charger bay without exceeding station capacity.
    """
    if total_grid_kw <= 0 or not active_sessions:
        return {"allocations": [], "allocated_kw": 0.0, "utilization": 0.0}

    count = len(active_sessions)
    fair_share_kw = total_grid_kw / count
    allocations = []
    allocated_total = 0.0

    for sess in active_sessions:
        bay_id = str(sess.get("bay_id", "EV-01"))
        max_accept = max(min_guarantee_kw, float(sess.get("max_accept_kw", 60.0)))
        priority = float(sess.get("priority_weight", 1.0))

        raw_kw = min(max_accept, max(min_guarantee_kw, fair_share_kw * priority))
        remaining_budget = max(0.0, total_grid_kw - allocated_total)
        assigned_kw = round(min(raw_kw, remaining_budget), 2)
        allocated_total += assigned_kw

        allocations.append({
            "bay_id": bay_id,
            "assigned_kw": assigned_kw,
            "throttled": assigned_kw < max_accept,
        })

    utilization = round(min(1.0, allocated_total / total_grid_kw), 3)
    return {
        "allocations": allocations,
        "allocated_kw": round(allocated_total, 2),
        "utilization": utilization,
    }
