# api/models.py
from django.db import models
from django.contrib.auth.models import User

# ==========================================
# 1. User Memory (For memoryApi.ts)
# ==========================================
class UserMemory(models.Model):
    user = models.OneToOneField(
        User, 
        on_delete=models.CASCADE, 
        related_name="memory"
    )
    # Using JSONField to store flexible key-value pairs (e.g., {"tone_preference": "professional", "onboarding_completed": True})
    context_data = models.JSONField(
        default=dict, 
        blank=True,
        help_text="Stores persistent context, user preferences, or extracted facts."
    )
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        verbose_name = "User Memory"
        verbose_name_plural = "User Memories"

    def __str__(self):
        return f"Memory for {self.user.username}"


# ==========================================
# 2. Chat History (For agentApi.ts)
# ==========================================
class ChatSession(models.Model):
    user = models.ForeignKey(
        User, 
        on_delete=models.CASCADE, 
        related_name="chats"
    )
    title = models.CharField(max_length=255, default="New Chat")
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)  # Crucial for sorting active chats

    class Meta:
        ordering = ["-updated_at"]  # Newest/most recently active chats first
        indexes = [
            models.Index(fields=["user", "-updated_at"]),  # Speeds up sidebar loading
        ]

    def __str__(self):
        return f"{self.title} ({self.user.username})"


class Message(models.Model):
    class SenderRole(models.TextChoices):
        USER = 'user', 'User'
        AGENT = 'agent', 'Agent'
        SYSTEM = 'system', 'System'  # Added for LLM system prompts or system logs

    session = models.ForeignKey(
        ChatSession, 
        on_delete=models.CASCADE, 
        related_name="messages"
    )
    sender = models.CharField(
        max_length=10, 
        choices=SenderRole.choices,
        default=SenderRole.USER
    )
    content = models.TextField()
    
    # For agents that return structured JSON tool calls or sources
    metadata = models.JSONField(
        default=dict, 
        blank=True, 
        help_text="Optional metadata (e.g., token count, model used, sources, tool calls)."
    )
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ["created_at"]  # Chronological order is vital for chat history replay
        indexes = [
            models.Index(fields=["session", "created_at"]),  # Speeds up message history loading
        ]

    def __str__(self):
        return f"{self.sender.capitalize()} in Session {self.session_id} at {self.created_at.strftime('%Y-%m-%d %H:%M')}"


# ==========================================
# 3. Knowledge Base / Documents (For docsApi.ts)
# ==========================================
class Document(models.Model):
    title = models.CharField(max_length=255)
    content = models.TextField()
    
    # Track document versioning or edit states
    is_archived = models.BooleanField(default=False)
    
    is_public = models.BooleanField(
        default=False, 
        help_text="Designates whether this document can be viewed by anyone."
    )
    
    # --- FIXED: Added the missing tags field here ---
    tags = models.JSONField(
        default=list,
        blank=True,
        help_text="A list of tags associated with this document (e.g., ['work', 'ai'])."
    )
    
    created_by = models.ForeignKey(
        User, 
        on_delete=models.SET_NULL, 
        null=True, 
        blank=True,
        related_name="documents"
    )
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ["-updated_at"]
        indexes = [
            models.Index(fields=["created_by", "-updated_at"]),
        ]

    def __str__(self):
        return self.title