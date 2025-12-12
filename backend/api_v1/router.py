# backend/api_v1/router.py
from rest_framework.routers import DefaultRouter


def get_api_router():
    """
    Builds and returns a DRF DefaultRouter with API v1 routes registered.
    Registration is defensive — it will attempt to import viewsets from known apps
    and silently skip ones that are not present so the router can be imported
    in early boot without failing.
    """
    router = DefaultRouter(trailing_slash=False)

    # Try to register known viewsets from your apps. Use try/except to avoid hard
    # import-time failures if an app isn't present yet.
    # Each registration is non-fatal if modules or attributes are missing.

    try:
        from welcome_image.views import WelcomeImageViewSet
        router.register(r"welcome-image", WelcomeImageViewSet, basename="welcome-image")
    except Exception:
        # skip if not available
        pass

    try:
        from agents.views import AgentViewSet
        router.register(r"agents", AgentViewSet, basename="agents")
    except Exception:
        pass

    try:
        from users.views import UserViewSet
        router.register(r"users", UserViewSet, basename="users")
    except Exception:
        pass

    try:
        from payments.views import PaymentViewSet
        router.register(r"payments", PaymentViewSet, basename="payments")
    except Exception:
        pass

    # Add other app viewsets here using the same pattern.

    return router
