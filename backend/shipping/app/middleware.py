"""Request logging middleware."""
import logging
import time

from fastapi import Request

logger = logging.getLogger("shipping.middleware")


async def log_requests(request: Request, call_next):
    start = time.time()
    response = await call_next(request)
    duration_ms = int((time.time() - start) * 1000)
    logger.info(
        "%s %s -> %s (%s ms)",
        request.method,
        request.url.path,
        response.status_code,
        duration_ms,
    )
    return response
