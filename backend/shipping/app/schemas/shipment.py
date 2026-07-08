"""Pydantic schemas for request/response validation."""
from datetime import datetime
from typing import Optional
from pydantic import BaseModel, Field, ConfigDict


class ShipmentBase(BaseModel):
    order_id: str = Field(..., min_length=1, max_length=64)
    user_id: str = Field(..., min_length=1, max_length=64)
    address: str = Field(..., min_length=1, max_length=255)
    city: str = Field(..., min_length=1, max_length=100)
    state: Optional[str] = Field(default=None, max_length=100)
    country: str = Field(..., min_length=1, max_length=100)
    postal_code: str = Field(..., min_length=1, max_length=20)
    total_weight: Optional[float] = Field(default=None, ge=0)
    carrier: Optional[str] = Field(default=None, max_length=50)


class ShipmentCreate(ShipmentBase):
    pass


class ShipmentUpdate(BaseModel):
    address: Optional[str] = Field(default=None, max_length=255)
    city: Optional[str] = Field(default=None, max_length=100)
    state: Optional[str] = Field(default=None, max_length=100)
    country: Optional[str] = Field(default=None, max_length=100)
    postal_code: Optional[str] = Field(default=None, max_length=20)
    carrier: Optional[str] = Field(default=None, max_length=50)
    status: Optional[str] = Field(default=None, max_length=32)
    tracking_number: Optional[str] = Field(default=None, max_length=100)


class ShipmentResponse(ShipmentBase):
    model_config = ConfigDict(from_attributes=True)

    id: int
    tracking_number: Optional[str] = None
    status: str
    shipping_cost: Optional[float] = None
    created_at: datetime
    updated_at: datetime
