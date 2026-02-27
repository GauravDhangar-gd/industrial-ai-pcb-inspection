from pydantic import BaseModel
from datetime import datetime
from typing import Optional, List

class UserBase(BaseModel):
    username: str
    role: str

class UserCreate(UserBase):
    password: str

class UserInDB(UserBase):
    id: int
    is_active: bool

    class Config:
        from_attributes = True

class Token(BaseModel):
    access_token: str
    token_type: str

class TokenData(BaseModel):
    username: Optional[str] = None

class InspectionBase(BaseModel):
    defect_class: str
    confidence: float

class InspectionCreate(InspectionBase):
    image_filename: str
    annotated_image: str
    user_id: int

class InspectionOut(InspectionBase):
    id: int
    timestamp: datetime
    image_filename: str
    annotated_image: str

    class Config:
        from_attributes = True

class DashboardStats(BaseModel):
    total_inspected: int
    defect_counts: dict
    accuracy: float