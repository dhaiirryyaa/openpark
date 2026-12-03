"""
Structured Model for Multi-Party Parking Split Settlements.
"""

from pydantic import BaseModel, Field


class SplitInvoiceModel(BaseModel):
    booking_ref: str = Field(..., description="OpenPark booking reference ID")
    total_inr: float = Field(..., ge=0.0)
    corporate_due_inr: float = Field(..., ge=0.0)
    driver_due_inr: float = Field(..., ge=0.0)
    fully_covered: bool = Field(default=False)
