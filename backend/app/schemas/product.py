from pydantic import BaseModel, Field, field_validator
from decimal import Decimal
from typing import Optional

class ProductBase(BaseModel):
    name: str = Field(..., min_length=1, description="Product name")
    sku: str = Field(..., min_length=1, description="Unique stock keeping unit")
    price: Decimal = Field(..., gt=Decimal("0.0"), description="Product price must be greater than zero")
    quantity_in_stock: int = Field(..., ge=0, description="Product quantity in stock cannot be negative")

class ProductCreate(ProductBase):
    pass

class ProductUpdate(BaseModel):
    name: Optional[str] = Field(None, min_length=1)
    sku: Optional[str] = Field(None, min_length=1)
    price: Optional[Decimal] = Field(None, gt=Decimal("0.0"))
    quantity_in_stock: Optional[int] = Field(None, ge=0)

class ProductResponse(ProductBase):
    id: int

    class Config:
        from_attributes = True
