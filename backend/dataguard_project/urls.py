from django.contrib import admin
from django.http import JsonResponse
from django.urls import path, include
from drf_spectacular.views import (
    SpectacularAPIView,
    SpectacularSwaggerView,
    SpectacularRedocView,
)


def home(request):
    """
    Root endpoint for the DataGuard AI API.
    """
    return JsonResponse({
        "message": "Welcome to DataGuard AI API",
        "status": "running",
        "documentation": {
            "swagger": "/api/docs/swagger/",
            "redoc": "/api/docs/redoc/",
            "schema": "/api/schema/",
        },
        "endpoints": {
            "authentication": "/api/auth/",
            "agent": "/api/agent/",
            "admin": "/admin/",
        }
    })


urlpatterns = [
    # Home
    path("", home, name="home"),

    # Django Admin
    path("admin/", admin.site.urls),

    # OpenAPI Schema & Documentation
    path("api/schema/", SpectacularAPIView.as_view(), name="schema"),
    path(
        "api/docs/swagger/",
        SpectacularSwaggerView.as_view(url_name="schema"),
        name="swagger-ui",
    ),
    path(
        "api/docs/redoc/",
        SpectacularRedocView.as_view(url_name="schema"),
        name="redoc",
    ),

    # API Endpoints
    path("api/auth/", include("authentication.urls")),
    path("api/agent/", include("agent.urls")),
]