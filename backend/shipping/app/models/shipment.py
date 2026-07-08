"""SQLAlchemy ORM model for shipments."""
from datetime import datetime
from sqlalchemy import Column, DateTime, Float, Integer, String
from app.database import Base


class Shipment(Base):
    __tablename__ = "shipments"

    id = Column(Integer, primary_key=True, autoincrement=True, index=True)
    order_id = Column(String(64), nullable=False, index=True)
    user_id = Column(String(64), nullable=False, index=True)
    address = Column(String(255), nullable=False)
    city = Column(String(100), nullable=False)
    state = Column(String(100), nullable=True)
    country = Column(String(100), nullable=False)
    postal_code = Column(String(20), nullable=False)
    carrier = Column(String(50), nullable=True)
    tracking_number = Column(String(100), nullable=True, unique=True)
    status = Column(String(32), nullable=False, default="PENDING")
    total_weight = Column(Float, nullable=True)
    shipping_cost = Column(Float, nullable=True)
    created_at = Column(DateTime, default=datetime.utcnow, nullable=False)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow, nullable=False)
