from sqlalchemy import Column, Integer, String, Float, DateTime, ForeignKey, Boolean
from sqlalchemy.sql import func
from .database import Base

class User(Base):
    __tablename__ = "users"
    id = Column(Integer, primary_key=True, index=True)
    username = Column(String, unique=True, index=True)
    hashed_password = Column(String)
    role = Column(String, default="operator")  # admin or operator
    is_active = Column(Boolean, default=True)

class Inspection(Base):
    __tablename__ = "inspections"
    id = Column(Integer, primary_key=True, index=True)
    image_filename = Column(String)
    defect_class = Column(String)   # "missing_track", "short_circuit", "hole_misalignment", "good"
    confidence = Column(Float)
    annotated_image = Column(String)  # filename of image with bounding boxes
    timestamp = Column(DateTime(timezone=True), server_default=func.now())
    user_id = Column(Integer, ForeignKey("users.id"))