# backend/safety/guardrails.py
"""
Guardrails module.
Implements rules to control AI agent behavior for safety.
"""

from .validator import SafetyValidator

class AIGuardrails:
    """
    Core AI guardrails class.
    Ensures all AI outputs respect safety and compliance rules.
    """

    def __init__(self):
        self.validator = SafetyValidator()

    def enforce(self, response: str) -> str:
        """
        Enforce guardrails on AI-generated response.
        If unsafe, return a default safe message.
        """
        if not self.validator.validate_output(response):
            return "[This response was blocked due to unsafe content.]"
        return response

    def enforce_list(self, responses: list) -> list:
        """Apply guardrails to a list of responses."""
        return [self.enforce(r) for r in responses]
