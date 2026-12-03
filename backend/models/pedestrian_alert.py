"""
Structured Model for Indoor Pedestrian Crosswalk Proximity Alerts.
"""

from pydantic import BaseModel, Field


class PedestrianAlertModel(BaseModel):
    zone_id: str = Field(..., description="Garage crosswalk sensor zone")
    vehicle_speed_kmh: float = Field(..., ge=0.0, le=80.0)
    distance_meters: float = Field(..., gt=0.0)
    pedestrians_detected: int = Field(default=1, ge=0)
    risk_score: float = Field(..., ge=0.0, le=1.0)
    alert_tier: str = Field(default="clear")
