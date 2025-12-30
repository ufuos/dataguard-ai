# =============================================================================
# File: users/models.py
# =============================================================================

from django.db import models
from django.contrib.auth.models import AbstractUser, Group, Permission


class User(AbstractUser):
    """
    Custom user model extending AbstractUser.
    Username/email authentication is preserved.
    Remember to set AUTH_USER_MODEL = "users.User" in settings.py
    """

    bio = models.TextField(blank=True, null=True)

    avatar = models.ImageField(
        upload_to="avatars/%Y/%m/%d/",
        blank=True,
        null=True
    )

    # Override default M2M fields to avoid reverse accessor clashes
    groups = models.ManyToManyField(
        Group,
        related_name="custom_user_groups",
        blank=True,
    )

    user_permissions = models.ManyToManyField(
        Permission,
        related_name="custom_user_permissions",
        blank=True,
    )

    def __str__(self):
        return self.username
