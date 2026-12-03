"""
Structured Model for Hydraulic Puzzle Stacker Lift Cycle Telemetry.
"""

from pydantic import BaseModel, Field


class StackerCycleModel(BaseModel):
    stacker_id: str = Field(..., description="Mechanical stacker unit identifier")
    target_tier: int = Field(..., ge=0, le=12)
    horizontal_shifts: int = Field(default=0, ge=0, le=10)
    estimated_seconds: float = Field(..., ge=0.0)
    priority_tier: str = Field(default="standard")
