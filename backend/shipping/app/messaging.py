"""RabbitMQ consumer for the shipping service.

Listens on the `order.events` exchange for `ORDER_CREATED` events and
creates a shipment record automatically.
"""
import json
import logging
import threading
import time
from typing import Optional

import pika
from pika.adapters.blocking_connection import BlockingChannel
from pika.exceptions import AMQPConnectionError

from app.config import get_settings
from app.database import SessionLocal
from app.services.shipment_service import ShipmentService

logger = logging.getLogger(__name__)

EXCHANGE_NAME = "order.events"
QUEUE_NAME = "shipping.order-created"
ROUTING_KEY = "ORDER_CREATED"


class RabbitConsumer:
    """Threaded consumer that reconnects on failure."""

    def __init__(self) -> None:
        self.settings = get_settings()
        self._thread: Optional[threading.Thread] = None
        self._stop = threading.Event()
        self._connection: Optional[pika.BlockingConnection] = None
        self._channel: Optional[BlockingChannel] = None

    def _connect(self) -> None:
        credentials = pika.PlainCredentials(
            self.settings.rabbitmq_user,
            self.settings.rabbitmq_password,
        )
        parameters = pika.ConnectionParameters(
            host=self.settings.rabbitmq_host,
            port=self.settings.rabbitmq_port,
            credentials=credentials,
            heartbeat=30,
            blocked_connection_timeout=10,
        )
        logger.info("Connecting to RabbitMQ at %s:%s", self.settings.rabbitmq_host, self.settings.rabbitmq_port)
        self._connection = pika.BlockingConnection(parameters)
        self._channel = self._connection.channel()
        self._channel.exchange_declare(exchange=EXCHANGE_NAME, exchange_type="topic", durable=True)
        self._channel.queue_declare(queue=QUEUE_NAME, durable=True)
        self._channel.queue_bind(exchange=EXCHANGE_NAME, queue=QUEUE_NAME, routing_key=ROUTING_KEY)
        self._channel.basic_qos(prefetch_count=8)
        logger.info("RabbitMQ consumer ready on %s", QUEUE_NAME)

    def _on_message(self, channel: BlockingChannel, method, properties, body) -> None:  # noqa: ANN001
        try:
            event = json.loads(body.decode("utf-8"))
        except json.JSONDecodeError:
            logger.exception("Invalid JSON received on %s", QUEUE_NAME)
            channel.basic_nack(delivery_tag=method.delivery_tag, requeue=False)
            return

        try:
            session = SessionLocal()
            try:
                service = ShipmentService(session)
                service.handle_order_created(event)
            finally:
                session.close()
        except Exception:  # noqa: BLE001
            logger.exception("Failed to process ORDER_CREATED event: %s", event)
            channel.basic_nack(delivery_tag=method.delivery_tag, requeue=True)
            return

        channel.basic_ack(delivery_tag=method.delivery_tag)

    def _run_loop(self) -> None:
        while not self._stop.is_set():
            try:
                self._connect()
                assert self._channel is not None
                self._channel.basic_consume(queue=QUEUE_NAME, on_message_callback=self._on_message)
                self._channel.start_consuming()
            except AMQPConnectionError:
                logger.warning("RabbitMQ connection lost, retrying in 5s")
                time.sleep(5)
            except Exception:  # noqa: BLE001
                logger.exception("Unexpected consumer error, retrying in 5s")
                time.sleep(5)
            finally:
                self._safe_close()

    def _safe_close(self) -> None:
        try:
            if self._connection and self._connection.is_open:
                self._connection.close()
        except Exception:  # noqa: BLE001
            pass
        self._connection = None
        self._channel = None

    def start(self) -> None:
        if self._thread and self._thread.is_alive():
            return
        self._stop.clear()
        self._thread = threading.Thread(target=self._run_loop, name="shipping-rabbit", daemon=True)
        self._thread.start()

    def stop(self) -> None:
        self._stop.set()
        self._safe_close()
        if self._thread:
            self._thread.join(timeout=5)
