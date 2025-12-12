import os
import requests
from django.http import JsonResponse

def health_check(request):
    """Basic health endpoint"""
    return JsonResponse({"status": "ok", "service": "wealthwise-backend"})

def external_service_check(url: str):
    """Ping external service and return status"""
    try:
        r = requests.get(url, timeout=2)
        return {"url": url, "status": r.status_code}
    except requests.RequestException as e:
        return {"url": url, "status": "error", "detail": str(e)}

# Example usage in urls.py
# path("health/", health_check),
# path("check-external/", lambda r: JsonResponse(external_service_check("https://api.openai.com")))
