from pydantic import BaseModel
from typing import List, Optional
from datetime import datetime

class ReturnedProductIn(BaseModel):
    product_id: int
    quantity: int

class ReturnCreate(BaseModel):
    tracking_number: str
    observation: Optional[str] = None
    created_by: str
    products: List[ReturnedProductIn]

class ReturnedProductOut(BaseModel):
    product_id: int
    code: str
    name: str
    quantity: int

    class Config:
        from_attributes = True

class ReturnResponse(BaseModel):
    id: int
    tracking_number: str
    carrier: Optional[str] = None
    observation: Optional[str] = None
    created_by: str
    created_at: datetime
    products: List[ReturnedProductOut]

    class Config:
        from_attributes = True

class ReturnProduct(BaseModel):
    product_id: int
    quantity: int

class ReturnDispatchResponse(BaseModel):
    order_number: str
    tracking_number: str
    products: List[ReturnedProductOut]  # ✅ Esto mostrará código y nombre correctamente

