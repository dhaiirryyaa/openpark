"""
Structured Model for Underground Air Quality and Ventilation Metrics.
"""

from pydantic import BaseModel, Field


class VentilationMetricModel(BaseModel):
    zone_id: str = Field(..., description="Subterranean zone or floor identifier")
    co_ppm: float = Field(..., ge=0.0, le=500.0)
    co2_ppm: float = Field(..., ge=300.0, le=10000.0)
    fan_duty_pct: int = Field(..., ge=0, le=100)
    air_status: str = Field(default="nominal")
