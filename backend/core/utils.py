# backend/core/utils.py
import re
import uuid
from datetime import datetime, timezone
from typing import Any, Dict


def camel_to_snake(name: str) -> str:
    """
    Convert CamelCase or camelCase to snake_case.
    """
    s1 = re.sub("(.)([A-Z][a-z]+)", r"\1_\2", name)
    return re.sub("([a-z0-9])([A-Z])", r"\1_\2", s1).lower()


def generate_uuid_str() -> str:
    return str(uuid.uuid4())


def now_iso() -> str:
    """
    Return current UTC time as ISO string with Z suffix.
    """
    return datetime.now(timezone.utc).isoformat().replace("+00:00", "Z")


def safe_dict_merge(base: Dict[str, Any], extra: Dict[str, Any]) -> Dict[str, Any]:
    """
    Merge two dicts shallowly but protect base keys: extra keys override base.
    """
    out = dict(base)
    out.update(extra or {})
    return out
