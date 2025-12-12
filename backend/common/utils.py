import uuid
import random
import string
from datetime import datetime

def generate_uuid() -> str:
    """Generate a unique UUID string."""
    return str(uuid.uuid4())

def random_string(length: int = 8) -> str:
    """Generate a random alphanumeric string."""
    letters_and_digits = string.ascii_letters + string.digits
    return ''.join(random.choice(letters_and_digits) for _ in range(length))

def current_timestamp() -> str:
    """Return the current UTC timestamp as ISO string."""
    return datetime.utcnow().isoformat()
