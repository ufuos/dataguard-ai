# backend/safety/moderation.py
"""
Content moderation module.
Responsible for detecting unsafe, offensive, or prohibited content.
"""

from typing import Tuple, List

PROHIBITED_WORDS = ["hate", "violence", "illegal", "terrorism"]

def moderate_text(text: str) -> Tuple[bool, List[str]]:
    """
    Check text for prohibited words.

    Returns:
        is_safe (bool): True if safe, False if contains prohibited content.
        flagged_words (list): List of prohibited words found.
    """
    flagged_words = [word for word in PROHIBITED_WORDS if word in text.lower()]
    is_safe = len(flagged_words) == 0
    return is_safe, flagged_words


def moderate_content(text: str, media_type: str = "text") -> bool:
    """
    General moderation interface for different content types.
    """
    if media_type == "text":
        is_safe, _ = moderate_text(text)
        return is_safe
    # Placeholder for future image/video moderation
    return True
