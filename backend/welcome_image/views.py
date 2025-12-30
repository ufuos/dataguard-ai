# =============================================================================
# File: welcome_image/views.py
# =============================================================================
from rest_framework import viewsets, permissions
from .models import WelcomeImage
from .serializers import WelcomeImageSerializer


class WelcomeImageViewSet(viewsets.ModelViewSet):
    queryset = WelcomeImage.objects.all().order_by("-created_at")
    serializer_class = WelcomeImageSerializer
    permission_classes = (permissions.IsAuthenticatedOrReadOnly,)

    # Optionally filter public images for anonymous users
    def get_queryset(self):
        qs = super().get_queryset()
        if not self.request.user.is_authenticated:
            qs = qs.filter(is_public=True)
        return qs
