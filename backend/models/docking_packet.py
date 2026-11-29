"""
Structured Model for Ultrasonic Docking Sensor Packets.
"""

from pydantic import BaseModel, Field
from typing import Optional


class DockingPacketModel(BaseModel):
    sensor_id: str = Field(..., description="Ultrasonic sensor transceiver ID")
    time_of_flight_us: float = Field(..., ge=0.0, description="Echo pulse delay in microseconds")
    ambient_temp_celsius: float = Field(default=25.0, ge=-20.0, le=60.0)
    confidence: float = Field(default=0.95, ge=0.0, le=1.0)
