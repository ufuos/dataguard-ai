# =============================================================================
# File: payments/models.py
# =============================================================================
from django.db import models
from django.conf import settings


class Payment(models.Model):
    STATUS_CHOICES = (
        ("pending", "Pending"),
        ("completed", "Completed"),
        ("failed", "Failed"),
        ("refunded", "Refunded"),
    )

    user = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name="payments"
    )
    amount = models.DecimalField(max_digits=10, decimal_places=2)
    currency = models.CharField(max_length=8, default="USD")
    provider = models.CharField(max_length=64, blank=True)
    provider_reference = models.CharField(max_length=255, blank=True)
    status = models.CharField(
        max_length=32,
        choices=STATUS_CHOICES,
        default="pending"
    )
    metadata = models.JSONField(default=dict, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"Payment {self.pk} - {self.user} - {self.amount} {self.currency}"
