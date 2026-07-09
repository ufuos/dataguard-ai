from django.db import models
from django.contrib.auth.models import User

class UserProfileMemory(models.Model):
    """
    Long-term persistent memory state representing user preferences, 
    accumulated facts, and systemic profile traits.
    """
    user = models.OneToOneField(User, on_delete=models.CASCADE, related_name="memory_profile")
    preferences = models.JSONField(default=dict, help_text="Explicit user preferences")
    accumulated_facts = models.JSONField(default=list, help_text="Extracted facts about user over time")
    updated_at = models.DateTimeField(auto_now=True)

    def __str__(self):
        return f"Memory Profile for {self.user.username}"


class ConversationSession(models.Model):
    """Tracks cross-session conversation states for LangGraph threads."""
    user = models.ForeignKey(User, on_delete=models.CASCADE, related_name="sessions")
    session_id = models.CharField(max_length=255, unique=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)


class MessageHistory(models.Model):
    """Stores sequential turns for context-window limitation & fallback management."""
    session = models.ForeignKey(ConversationSession, on_delete=models.CASCADE, related_name="messages")
    role = models.CharField(max_length=50, choices=[('user', 'User'), ('assistant', 'Assistant'), ('system', 'System')])
    content = models.TextField()
    timestamp = models.DateTimeField(auto_now_add=True)
