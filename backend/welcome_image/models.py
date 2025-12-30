# =============================================================================
# File: welcome_image/models.py
# =============================================================================
from django.db import models


class WelcomeImage(models.Model):
    image = models.ImageField(upload_to="welcome/%Y/%m/%d/")
    caption = models.CharField(max_length=255, blank=True)
    is_public = models.BooleanField(default=True)
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return self.caption or f"WelcomeImage {self.pk}"
