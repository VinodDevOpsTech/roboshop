"""Health check endpoint."""
from fastapi import APIRouter
from sqlalchemy import text

from app.database import SessionLocal

router = APIRouter(tags=["health"])


@router.get("/health")
def health() -> dict:
    db_status = "ok"
    try:
        session = SessionLocal()
        try:
            session.execute(text("SELECT 1"))
        finally:
            session.close()
    except Exception as exc:  # noqa: BLE001
        db_status = f"error: {exc}"

    return {"status": "UP" if db_status == "ok" else "DEGRADED", "database": db_status}
