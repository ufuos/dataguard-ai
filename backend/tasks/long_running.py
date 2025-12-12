# backend/tasks/long_running.py
from celery import shared_task
import time
import logging

logger = logging.getLogger(__name__)

@shared_task(bind=True)
def daily_task(self):
    """
    Example of a long-running daily task.
    """
    logger.info("Starting daily long-running task...")
    time.sleep(5)  # simulate work
    logger.info("Daily long-running task completed.")
    return "Completed"

@shared_task(bind=True)
def heavy_computation(self, data):
    """
    Simulate CPU-bound heavy computation.
    """
    logger.info(f"Processing heavy computation on data: {data}")
    time.sleep(10)  # simulate heavy work
    result = sum(range(1000000))  # dummy computation
    logger.info("Heavy computation completed.")
    return result
