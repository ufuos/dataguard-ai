# backend/project/urls.py
from django.contrib import admin
from django.urls import path, include
from django.http import JsonResponse

def health_view(request):
    return JsonResponse({"status": "ok", "service": "backend", "version": "1.0"})

urlpatterns = [
    path('admin/', admin.site.urls),

    # Health endpoint
    path("health/", health_view),

    # API v1 root
    path("api/v1/", include("api_v1.urls")),

            
]
