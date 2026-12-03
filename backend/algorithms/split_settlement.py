"""
OpenPark - Dynamic Fleet Split-Invoice Settlement Calculator
Splits commercial parking & EV charging invoices between corporate fleet budgets and drivers.
"""

from typing import Dict, Any


def calculate_split_settlement(
    total_amount_inr: float,
    corporate_cap_inr: float = 150.0,
    corporate_share_pct: float = 0.8,
) -> Dict[str, Any]:
    """
    Allocates invoice total between corporate fleet wallet and driver personal wallet.
    """
    total = max(0.0, round(float(total_amount_inr), 2))
    cap = max(0.0, float(corporate_cap_inr))
    pct = min(1.0, max(0.0, float(corporate_share_pct)))

    corp_due = round(min(cap, total * pct), 2)
    driver_due = round(max(0.0, total - corp_due), 2)

    return {
        "total_inr": total,
        "corporate_due_inr": corp_due,
        "driver_due_inr": driver_due,
        "fully_covered": driver_due == 0.0,
    }
