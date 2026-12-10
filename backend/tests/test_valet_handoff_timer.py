"""
Unit tests for valet key-to-curb retrieval timer estimator.
"""

from backend.algorithms.valet_handoff_timer import estimate_valet_retrieval_seconds


def test_valet_retrieval_fast_surface():
    res = estimate_valet_retrieval_seconds(basement_floors=0, walking_distance_m=27.0, queue_depth=0)
    assert res["estimated_seconds"] == 65
    assert res["sla_tier"] == "fast"


def test_valet_retrieval_deep_basement_with_queue():
    res = estimate_valet_retrieval_seconds(basement_floors=3, walking_distance_m=81.0, queue_depth=4)
    # elevator=42 + walk=60 + drive=99 + queue=220 = 421s
    assert res["estimated_seconds"] == 421
    assert res["estimated_minutes"] == 7.0
    assert res["sla_tier"] == "delayed"
