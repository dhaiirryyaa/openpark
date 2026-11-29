"""
OpenPark - Multi-Floor Underground Garage RF Signal Attenuation Estimator
Models path loss for BLE beacons and GPS repeaters through reinforced concrete slabs.
"""

import math
from typing import Dict, Any


def estimate_underground_rf_path_loss(
    distance_meters: float,
    floor_barrier_count: int = 0,
    frequency_mhz: float = 2400.0,
    concrete_attenuation_db_per_slab: float = 14.5
) -> Dict[str, Any]:
    """
    Calculates total RF path loss (dB) and received signal strength indicator (RSSI).
    Formula: L = 20*log10(d) + 20*log10(f) - 27.55 + N * L_slab
    """
    d = max(0.5, distance_meters)
    f = max(100.0, frequency_mhz)
    free_space_loss = 20.0 * math.log10(d) + 20.0 * math.log10(f) - 27.55
    floor_loss = max(0, floor_barrier_count) * concrete_attenuation_db_per_slab
    total_loss_db = round(free_space_loss + floor_loss, 2)

    # Reference Tx Power = 0 dBm (1 mW standard BLE)
    estimated_rssi = round(0.0 - total_loss_db, 1)
    link_quality = "excellent" if estimated_rssi > -65 else "good" if estimated_rssi > -80 else "poor" if estimated_rssi > -95 else "lost"

    return {
        "total_path_loss_db": total_loss_db,
        "estimated_rssi_dbm": estimated_rssi,
        "link_quality": link_quality,
        "floor_barriers": max(0, floor_barrier_count)
    }
