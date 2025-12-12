# backend/core/base_models.py
import uuid
from django.db import models
from django.utils import timezone


class UUIDModel(models.Model):
    """
    Abstract model providing a UUID primary key named `id`.
    """
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)

    class Meta:
        abstract = True


class TimeStampedModel(models.Model):
    """
    Abstract model that provides created and modified timestamps.
    """
    created_at = models.DateTimeField(default=timezone.now, editable=False)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        abstract = True


class UUIDTimeStampedModel(UUIDModel, TimeStampedModel):
    """
    Convenience abstract model that includes both UUID primary key and timestamps.
    """

    class Meta:
        abstract = True
