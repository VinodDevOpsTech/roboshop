"""Business logic for shipments."""
import logging
import secrets
from typing import List, Optional

from sqlalchemy.orm import Session

from app.models.shipment import Shipment
from app.schemas.shipment import ShipmentCreate, ShipmentUpdate

logger = logging.getLogger(__name__)

VALID_STATUSES = {"PENDING", "PROCESSING", "SHIPPED", "IN_TRANSIT", "DELIVERED", "CANCELLED"}


class ShipmentNotFoundError(Exception):
    pass


class InvalidStatusError(Exception):
    pass


class ShipmentService:
    """Encapsulates shipment persistence and business rules."""

    BASE_COST = 5.0
    PER_KG_COST = 1.5

    def __init__(self, db: Session):
        self.db = db

    def get(self, shipment_id: int) -> Shipment:
        shipment = self.db.query(Shipment).filter(Shipment.id == shipment_id).first()
        if not shipment:
            raise ShipmentNotFoundError(f"Shipment {shipment_id} not found")
        return shipment

    def list(self, user_id: Optional[str] = None, limit: int = 50, offset: int = 0) -> List[Shipment]:
        query = self.db.query(Shipment)
        if user_id:
            query = query.filter(Shipment.user_id == user_id)
        return query.order_by(Shipment.created_at.desc()).offset(offset).limit(limit).all()

    def create(self, payload: ShipmentCreate) -> Shipment:
        shipment = Shipment(
            order_id=payload.order_id,
            user_id=payload.user_id,
            address=payload.address,
            city=payload.city,
            state=payload.state,
            country=payload.country,
            postal_code=payload.postal_code,
            carrier=payload.carrier,
            total_weight=payload.total_weight,
            shipping_cost=self._compute_cost(payload.total_weight),
            tracking_number=self._generate_tracking(),
            status="PROCESSING",
        )
        self.db.add(shipment)
        self.db.commit()
        self.db.refresh(shipment)
        logger.info("Created shipment id=%s order=%s", shipment.id, shipment.order_id)
        return shipment

    def update(self, shipment_id: int, payload: ShipmentUpdate) -> Shipment:
        shipment = self.get(shipment_id)
        data = payload.model_dump(exclude_unset=True)
        if "status" in data and data["status"] not in VALID_STATUSES:
            raise InvalidStatusError(f"Invalid status: {data['status']}")
        for key, value in data.items():
            setattr(shipment, key, value)
        self.db.commit()
        self.db.refresh(shipment)
        return shipment

    def delete(self, shipment_id: int) -> None:
        shipment = self.get(shipment_id)
        self.db.delete(shipment)
        self.db.commit()

    def handle_order_created(self, event: dict) -> None:
        """Consume an ORDER_CREATED event from RabbitMQ and create a shipment."""
        order_id = event.get("order_id") or event.get("id")
        user_id = event.get("user_id")
        address = event.get("address") or {}
        total_weight = float(event.get("total_weight", 1.0))
        if not order_id or not user_id:
            logger.warning("ORDER_CREATED event missing order_id/user_id: %s", event)
            return
        existing = self.db.query(Shipment).filter(Shipment.order_id == order_id).first()
        if existing:
            logger.info("Shipment already exists for order %s", order_id)
            return
        shipment = Shipment(
            order_id=order_id,
            user_id=user_id,
            address=address.get("street", ""),
            city=address.get("city", ""),
            state=address.get("state"),
            country=address.get("country", ""),
            postal_code=address.get("postal_code", ""),
            total_weight=total_weight,
            shipping_cost=self._compute_cost(total_weight),
            tracking_number=self._generate_tracking(),
            status="PROCESSING",
        )
        self.db.add(shipment)
        self.db.commit()
        logger.info("Auto-created shipment for order %s", order_id)

    def _compute_cost(self, weight: Optional[float]) -> float:
        if weight is None or weight <= 0:
            return self.BASE_COST
        return round(self.BASE_COST + (self.PER_KG_COST * weight), 2)

    @staticmethod
    def _generate_tracking() -> str:
        return "TRK-" + secrets.token_hex(4).upper()
