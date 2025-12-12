# backend/core/exceptions.py
from dataclasses import dataclass
from typing import Any, Dict, Optional

from rest_framework.exceptions import APIException
from rest_framework import status


@dataclass
class ErrorDetail:
    code: str
    message: str
    extra: Optional[Dict[str, Any]] = None


class AppAPIException(APIException):
    """
    Standardized API exception for the application.
    Carries a machine-readable code and optional extra payload for clients.
    """

    status_code = status.HTTP_400_BAD_REQUEST
    default_code = "error"
    default_detail = "An error occurred."

    def __init__(self, message: str = None, code: str = None, status_code: int = None, extra: dict = None):
        if message is None:
            message = self.default_detail
        if code is None:
            code = self.default_code
        if status_code is not None:
            self.status_code = status_code

        super().__init__(detail=message, code=code)
        self.error = ErrorDetail(code=code, message=str(message), extra=extra or {})

    def to_dict(self):
        payload = {"code": self.error.code, "message": self.error.message}
        if self.error.extra:
            payload["extra"] = self.error.extra
        return payload


class NotFoundError(AppAPIException):
    status_code = status.HTTP_404_NOT_FOUND
    default_code = "not_found"
    default_detail = "Requested resource was not found."


class ConflictError(AppAPIException):
    status_code = status.HTTP_409_CONFLICT
    default_code = "conflict"
    default_detail = "Conflict with the current state of the resource."


class InternalServiceError(AppAPIException):
    status_code = status.HTTP_500_INTERNAL_SERVER_ERROR
    default_code = "internal_error"
    default_detail = "Internal server error."
