# backend/safety/filters.py
"""
Content filtering module.
Sanitizes and filters user or agent input before processing.
"""

import re

def remove_special_characters(text: str) -> str:
    """Remove special characters to prevent injections."""
    return re.sub(r"[^a-zA-Z0-9\s]", "", text)

def limit_length(text: str, max_length: int = 500) -> str:
    """Truncate text to a maximum length."""
    return text[:max_length]

def clean_input(text: str) -> str:
    """Run all filters on input."""
    text = remove_special_characters(text)
    text = limit_length(text)
    return text
