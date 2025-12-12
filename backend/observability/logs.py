import logging
import sys
from pythonjsonlogger import jsonlogger

# Configure root logger
logger = logging.getLogger()
logger.setLevel(logging.INFO)

# JSON formatter for structured logs
formatter = jsonlogger.JsonFormatter(
    '%(asctime)s %(levelname)s %(name)s %(message)s'
)

# Console handler
console_handler = logging.StreamHandler(sys.stdout)
console_handler.setFormatter(formatter)
logger.addHandler(console_handler)

# Optional: File handler
file_handler = logging.FileHandler("logs/backend.log")
file_handler.setFormatter(formatter)
logger.addHandler(file_handler)

def get_logger(name: str):
    """Return a child logger with the given name."""
    return logging.getLogger(name)
