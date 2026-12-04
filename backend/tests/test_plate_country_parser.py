"""
Unit tests for automated license plate regional prefix parser.
"""

from backend.algorithms.plate_country_parser import parse_plate_region


def test_parse_plate_region_known():
    res = parse_plate_region("KA-01-MJ-4821")
    assert res["normalized"] == "KA01MJ4821"
    assert res["state_code"] == "KA"
    assert res["region"] == "Karnataka"
    assert res["valid_prefix"] is True


def test_parse_plate_region_unknown_and_short():
    other = parse_plate_region("XX99AB1234")
    assert other["region"] == "Other"
    assert other["valid_prefix"] is False

    short = parse_plate_region("KA")
    assert short["valid_prefix"] is False
    assert short["region"] == "Unknown"
