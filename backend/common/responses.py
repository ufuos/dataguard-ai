from rest_framework.response import Response
from rest_framework import status

def success_response(data=None, message="Success", code=status.HTTP_200_OK):
    """Standardized success response."""
    return Response({"status": "success", "message": message, "data": data}, status=code)

def error_response(message="Error", data=None, code=status.HTTP_400_BAD_REQUEST):
    """Standardized error response."""
    return Response({"status": "error", "message": message, "data": data}, status=code)

def not_found_response(message="Not found", data=None):
    """Standardized 404 response."""
    return Response({"status": "error", "message": message, "data": data}, status=status.HTTP_404_NOT_FOUND)
