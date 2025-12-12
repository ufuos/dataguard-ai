from django.urls import path, include
from rest_framework.routers import DefaultRouter

# Create a central router and include app routers via include()
router = DefaultRouter()

urlpatterns = [
    path("welcome/", include("api_v1.apps.welcome_image.urls")),
    path("agents/", include("api_v1.apps.agents.urls")),
    path("users/", include("api_v1.apps.users.urls")),
    path("payments/", include("api_v1.apps.payments.urls")),
]
