"""
Unit tests for accessible wheelchair parking bay allocator.
"""

from backend.algorithms.disabled_bay_allocator import allocate_accessible_bay


def test_allocate_accessible_bay_selects_optimal_eligible():
    bays = [
        {"bay_id": "A-01", "available": True, "aisle_width_cm": 300, "elevator_distance_m": 5.0, "slope_pct": 0.5},
        {"bay_id": "A-02", "available": False, "aisle_width_cm": 360, "elevator_distance_m": 4.0, "slope_pct": 0.0},
        {"bay_id": "A-03", "available": True, "aisle_width_cm": 350, "elevator_distance_m": 10.0, "slope_pct": 1.0},
        {"bay_id": "A-04", "available": True, "aisle_width_cm": 340, "elevator_distance_m": 25.0, "slope_pct": 2.0},
    ]
    selected = allocate_accessible_bay(bays)
    assert selected is not None
    assert selected["bay_id"] == "A-03"


def test_allocate_accessible_bay_none_available():
    assert allocate_accessible_bay([]) is None
    assert allocate_accessible_bay([{"bay_id": "B-01", "available": True, "aisle_width_cm": 280}]) is None
