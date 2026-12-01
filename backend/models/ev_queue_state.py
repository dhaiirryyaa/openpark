"""
Structured Model for EV Charger Queue State Packets.
"""

from pydantic import BaseModel, Field


class EVQueueStateModel(BaseModel):
    lot_id: int = Field(..., ge=1, description="Parking facility identifier")
    bay_id: str = Field(..., description="Charger bay code e.g. EV-02")
    queued_vehicles: int = Field(default=0, ge=0, le=100)
    grid_limit_kw: float = Field(default=120.0, gt=0.0)
    estimated_wait_min: int = Field(default=0, ge=0)
