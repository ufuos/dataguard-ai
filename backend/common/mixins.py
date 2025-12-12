from functools import wraps
import logging

logger = logging.getLogger(__name__)

class LoggingMixin:
    """
    Mixin to add logging to Django CBVs or functions.
    """
    def log(self, message: str, level: str = "info"):
        if level.lower() == "debug":
            logger.debug(message)
        elif level.lower() == "warning":
            logger.warning(message)
        elif level.lower() == "error":
            logger.error(message)
        else:
            logger.info(message)

def log_function_call(func):
    """Decorator to log function calls."""
    @wraps(func)
    def wrapper(*args, **kwargs):
        logger.info(f"Calling function {func.__name__} with args={args}, kwargs={kwargs}")
        return func(*args, **kwargs)
    return wrapper
