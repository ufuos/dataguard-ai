=============================================================================
# File: users/models.py
# =============================================================================
from django.db import models
from django.contrib.auth.models import AbstractUser




class User(AbstractUser):
"""Simple custom user extending AbstractUser so you can add fields later.
Username/email authentication is preserved; update AUTH_USER_MODEL in settings.
"""
bio = models.TextField(blank=True, null=True)
avatar = models.ImageField(upload_to="avatars/%Y/%m/%d/", blank=True, null=True)


def __str__(self):
return self.username

