# backend/core/middleware.py
import json
import logging
import traceback
from typing import Callable

from django.http import JsonResponse
from django.utils.deprecation import MiddlewareMixin
from rest_framework.serializers import ValidationError as DRFValidationError

from .exceptions import AppAPIException, InternalServiceError

logger = logging.getLogger(__name__)


class RequestLoggingMiddleware(MiddlewareMixin):
    """
    Simple middleware to add basic request logging. Keep minimal — can be extended to structured logs.
    """

    def process_request(self, request):
        # Example: log method and path. Avoid logging sensitive headers/body.
        logger.debug("Request: %s %s", request.method, request.get_full_path())

    def process_response(self, request, response):
        logger.debug("Response status: %s for %s %s", getattr(response, "status_code", "unknown"), request.method,
                     request.get_full_path() if request else "unknown")
        return response


class ExceptionHandlingMiddleware(MiddlewareMixin):
    """
    Catch AppAPIException and DRF ValidationError and convert to JSON responses.
    Any unexpected exceptions are converted to InternalServiceError to avoid leaking details.
    """

    def process_exception(self, request, exception):
        # App-specific exceptions -> format predictable JSON
        if isinstance(exception, AppAPIException):
            payload = exception.to_dict()
            return JsonResponse({"error": payload}, status=exception.status_code)

        # DRF validation errors happen frequently in API views; convert to a structured response
        if isinstance(exception, DRFValidationError):
            # DRF ValidationError may be a dict/list/string
            detail = exception.detail if hasattr(exception, "detail") else exception
            return JsonResponse({"error": {"code": "validation_error", "message": "Validation failed.", "detail": detail}},
                                status=400)

        # Unexpected exceptions -> log and return generic 500
        logger.error("Unhandled exception: %s", traceback.format_exc())
        err = InternalServiceError()
        return JsonResponse({"error": err.to_dict()}, status=err.status_code)
