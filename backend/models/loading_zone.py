"""
Structured Model for Curbside Commercial Loading Zones & Stays.
"""

from pydantic import BaseModel, Field
from typing import Optional


class LoadingZoneModel(BaseModel):
    zone_id: str = Field(..., description="Unique loading zone identifier")
    max_stay_minutes: int = Field(default=30, ge=5, le=120)
    bay_capacity: int = Field(default=2, ge=1, le=10)
    current_occupancy: int = Field(default=0, ge=0)
    is_active: bool = Field(default=True)
