"""Shipping Service - FastAPI entry point.

Exposes REST endpoints for shipment management backed by MySQL and
listens for asynchronous order events through RabbitMQ.
"""
import logging
import sys
from contextlib import asynccontextmanager

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.config import get_settings
from app.database import engine, Base
from app.messaging import RabbitConsumer
from app.middleware import log_requests
from app.routes.shipping import router as shipping_router
from app.routes.health import router as health_router

# Logging configuration
logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s [%(levelname)s] %(name)s: %(message)s",
    stream=sys.stdout,
)
logger = logging.getLogger("shipping")

settings = get_settings()
consumer: RabbitConsumer | None = None


@asynccontextmanager
async def lifespan(app: FastAPI):
    global consumer
    logger.info("Starting Shipping service (env=%s)", settings.app_env)
    Base.metadata.create_all(bind=engine)

    consumer = RabbitConsumer()
    consumer.start()
    try:
        yield
    finally:
        logger.info("Shutting down Shipping service")
        if consumer is not None:
            consumer.stop()


app = FastAPI(
    title="RoboShop Shipping Service",
    description="Manages shipments, persists in MySQL, consumes events from RabbitMQ.",
    version="1.0.0",
    lifespan=lifespan,
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)
app.middleware("http")(log_requests)

app.include_router(health_router)
app.include_router(shipping_router, prefix="/shipping", tags=["shipping"])


@app.get("/", include_in_schema=False)
def root() -> dict:
    return {"service": "shipping", "status": "running"}
