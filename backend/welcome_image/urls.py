# =============================================================================
# File: welcome_image/urls.py
# =============================================================================
from rest_framework.routers import DefaultRouter
from .views import WelcomeImageViewSet


router = DefaultRouter()
router.register(r"welcome", WelcomeImageViewSet, basename="welcome")


urlpatterns = router.urls