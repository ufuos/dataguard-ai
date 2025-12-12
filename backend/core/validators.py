# backend/core/validators.py
from typing import Any, Callable
import re

from rest_framework.serializers import ValidationError


def validate_non_empty_string(value: Any):
    """
    Ensure a value is a non-empty string.
    Usage in serializer:
        my_field = serializers.CharField(validators=[validate_non_empty_string])
    """
    if not isinstance(value, str):
        raise ValidationError("Value must be a string.")
    if not value.strip():
        raise ValidationError("This field may not be blank.")


def validate_slug_like(value: Any):
    """
    Validate that value is url/slug safe (letters, numbers, hyphens, underscores).
    """
    if not isinstance(value, str):
        raise ValidationError("Invalid value.")
    if not re.match(r'^[a-zA-Z0-9-_]+$', value):
        raise ValidationError("Only alphanumeric characters, hyphens and underscores are allowed.")


def validate_positive_int(value: Any):
    """
    Ensure the value represents a positive integer (or zero).
    Works as a validator on an IntegerField or when passed raw.
    """
    try:
        val = int(value)
    except Exception:
        raise ValidationError("Value must be an integer.")
    if val < 0:
        raise ValidationError("Value must be zero or positive.")


def regex_validator(pattern: str, message: str = "Invalid format.") -> Callable[[Any], None]:
    """
    Factory returning a DRF-style validator that validates value with the provided regex.
    """
    compiled = re.compile(pattern)

    def validator(value):
        if not isinstance(value, str) or not compiled.match(value):
            raise ValidationError(message)

    return validator
