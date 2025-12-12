# backend/api_v1/exception_handler.py
from rest_framework.views import exception_handler as drf_exception_handler
from rest_framework.response import Response

from core.exceptions import AppAPIException


def custom_exception_handler(exc, context):
    """
    Wrap DRF's default exception handler to return our AppAPIException-like payloads
    where possible. If exc is our AppAPIException, convert to expected JSON.
    """

    # If it's our app's exception, format directly
    if isinstance(exc, AppAPIException):
        return Response({"error": exc.to_dict()}, status=exc.status_code)

    # Let DRF build its standard response for other exceptions (ValidationError, AuthenticationFailed, etc.)
    response = drf_exception_handler(exc, context)

    if response is None:
        # Unknown exceptions — we could return None to let Django middleware handle it,
        # but we'll convert into a generic format to keep APIs consistent.
        # Avoid exposing sensitive details.
        generic = {"error": {"code": "internal_error", "message": "Internal server error."}}
        return Response(generic, status=500)

    # For DRF provided responses (e.g. field errors), convert to our envelope
    return Response({"error": {"code": "drf_error", "detail": response.data}}, status=response.status_code)
