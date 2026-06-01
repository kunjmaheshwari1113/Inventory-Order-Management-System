from pydantic import BaseModel, EmailStr, Field

class CustomerBase(BaseModel):
    full_name: str = Field(..., min_length=1, description="Customer's full name")
    email: EmailStr = Field(..., description="Customer's unique email address")
    phone_number: str = Field(..., min_length=1, description="Customer's phone number")

class CustomerCreate(CustomerBase):
    pass

class CustomerResponse(CustomerBase):
    id: int

    class Config:
        from_attributes = True
