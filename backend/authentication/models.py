
from django.contrib.auth.models import AbstractUser
from django.db import models


class User(AbstractUser):
    """
    Custom User Model supporting role-based access governance for DataGuard AI.
    Data Stewards have elevated permissions to approve agent remediation plans.
    """
    class Role(models.TextChoices):
        DATA_STEWARD = 'STEWARD', 'Data Steward'
        DATA_ENGINEER = 'ENGINEER', 'Data Engineer'
        ADMIN = 'ADMIN', 'Administrator'

    role = models.CharField(
        max_length=20,
        choices=Role.choices,
        default=Role.DATA_ENGINEER,
        help_text="Determines authorization levels for Human-in-the-Loop approvals."
    )
    department = models.CharField(
        max_length=100,
        blank=True,
        null=True,
        help_text="Data domain or team (e.g., Core Analytics, Finance Engineering)."
    )

    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    def is_steward(self) -> bool:
        return self.role in [self.Role.DATA_STEWARD, self.Role.ADMIN]

    def __str__(self):
        return f"{self.username} [{self.get_role_display()}]"