"""
Structured Model for ANPR Camera Frame Confidence Logs.
"""

from pydantic import BaseModel, Field


class ANPRConfidenceModel(BaseModel):
    camera_id: str = Field(..., description="Gate ANPR camera identifier")
    raw_ocr_confidence: float = Field(..., ge=0.0, le=1.0)
    lux_level: float = Field(default=250.0, ge=0.0)
    glare_index: float = Field(default=0.0, ge=0.0, le=1.0)
    adjusted_confidence: float = Field(..., ge=0.0, le=1.0)
    requires_fallback: bool = Field(default=False)
