"""
OpenPark - Automated License Plate State/Country Prefix Parser
Identifies regional registration codes (e.g. KA, MH, DL, TN) for barrier ANPR enrichment.
"""

from typing import Dict, Any

INDIA_STATE_CODES = {
    "KA": "Karnataka",
    "MH": "Maharashtra",
    "DL": "Delhi",
    "TN": "Tamil Nadu",
    "TS": "Telangana",
    "KL": "Kerala",
    "GJ": "Gujarat",
    "UP": "Uttar Pradesh",
    "HR": "Haryana",
    "WB": "West Bengal",
}


def parse_plate_region(plate: str) -> Dict[str, Any]:
    """
    Extracts normalized two-letter state/region prefix and vehicle class hint.
    """
    cleaned = "".join(ch for ch in str(plate or "").upper() if ch.isalnum())
    if len(cleaned) < 4:
        return {"normalized": cleaned, "state_code": "", "region": "Unknown", "valid_prefix": False}

    prefix = cleaned[:2]
    region = INDIA_STATE_CODES.get(prefix, "Other")
    return {
        "normalized": cleaned,
        "state_code": prefix,
        "region": region,
        "valid_prefix": prefix in INDIA_STATE_CODES,
    }
