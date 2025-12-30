from django.urls import path, include
from rest_framework.routers import DefaultRouter

# Create a central router and include app routers via include()
router = DefaultRouter()

urlpatterns = [
    path("welcome/", include("welcome_image.urls")),
    path("agents/", include("agents.urls")),
    path("users/", include("users.urls")),
    path("payments/", include("payments.urls")),
]
