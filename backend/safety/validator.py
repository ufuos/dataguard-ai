# backend/safety/validator.py
"""
Validator module.
Checks the validity and safety of inputs and outputs.
"""

from .moderation import moderate_content
from .filters import clean_input

class SafetyValidator:
    """
    Safety validator for AI agent interactions.
    """

    def __init__(self, max_length: int = 500):
        self.max_length = max_length

    def validate_input(self, text: str) -> bool:
        """
        Validate user input: length, format, and moderation.
        """
        text = clean_input(text)
        if len(text) > self.max_length:
            return False
        return moderate_content(text, media_type="text")

    def validate_output(self, text: str) -> bool:
        """
        Validate AI-generated output before sending to the user.
        """
        return moderate_content(text, media_type="text")
