# Create your models here.
from django.conf import settings
from django.db import models


class Agent(models.Model):
    """
    Core Agent model.

    Represents an AI / automation agent owned by a user.
    Stores configuration, execution state, and last run metadata.
    """

    STATUS_IDLE = "idle"
    STATUS_RUNNING = "running"
    STATUS_COMPLETED = "completed"
    STATUS_ERROR = "error"

    STATUS_CHOICES = [
        (STATUS_IDLE, "Idle"),
        (STATUS_RUNNING, "Running"),
        (STATUS_COMPLETED, "Completed"),
        (STATUS_ERROR, "Error"),
    ]

    owner = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name="agents",
        help_text="User who owns this agent",
    )

    name = models.CharField(
        max_length=255,
        help_text="Human-readable name of the agent",
    )

    description = models.TextField(
        blank=True,
        help_text="Optional description of what the agent does",
    )

    config = models.JSONField(
        help_text="Agent configuration (prompt, steps, tools, etc.)",
    )

    status = models.CharField(
        max_length=20,
        choices=STATUS_CHOICES,
        default=STATUS_IDLE,
        help_text="Current execution status of the agent",
    )

    last_run_at = models.DateTimeField(
        null=True,
        blank=True,
        help_text="Timestamp of the last execution",
    )

    last_run_output = models.TextField(
        blank=True,
        help_text="Output, logs, or summary from the last agent run",
    )

    created_at = models.DateTimeField(
        auto_now_add=True,
        help_text="When the agent was created",
    )

    updated_at = models.DateTimeField(
        auto_now=True,
        help_text="Last updated timestamp",
    )

    class Meta:
        ordering = ["-created_at"]
        indexes = [
            models.Index(fields=["owner"]),
            models.Index(fields=["status"]),
        ]
        verbose_name = "Agent"
        verbose_name_plural = "Agents"

    def __str__(self):
        return f"{self.name} (owner={self.owner})"

    # --- Helper methods used by tasks / views ---

    def mark_running(self):
        self.status = self.STATUS_RUNNING
        self.save(update_fields=["status"])

    def mark_completed(self, output: str | None = None):
        self.status = self.STATUS_COMPLETED
        if output is not None:
            self.last_run_output = output
        self.save(update_fields=["status", "last_run_output"])

    def mark_error(self, error_message: str | None = None):
        self.status = self.STATUS_ERROR
        if error_message:
            self.last_run_output = error_message
        self.save(update_fields=["status", "last_run_output"])
