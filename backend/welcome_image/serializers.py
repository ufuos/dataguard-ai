# =============================================================================
# File: welcome_image/serializers.py
# =============================================================================
from rest_framework import serializers
from .models import WelcomeImage


class WelcomeImageSerializer(serializers.ModelSerializer):
    class Meta:
        model = WelcomeImage
        fields = ("id", "image", "caption", "is_public", "created_at")
        read_only_fields = ("id", "created_at")
