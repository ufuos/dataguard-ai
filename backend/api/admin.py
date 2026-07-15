from django.contrib import admin
from .models import UserMemory, ChatSession, Message, Document


@admin.register(UserMemory)
class UserMemoryAdmin(admin.ModelAdmin):
    list_display = ("user", "created_at", "updated_at")
    search_fields = ("user__username", "user__email")
    readonly_fields = ("created_at", "updated_at")


# Allows you to view and edit messages directly inside the Chat Session detail page
class MessageInline(admin.TabularInline):
    model = Message
    extra = 0
    readonly_fields = ("created_at",)
    fields = ("sender", "content", "metadata", "created_at")


@admin.register(ChatSession)
class ChatSessionAdmin(admin.ModelAdmin):
    list_display = ("title", "user", "created_at", "updated_at")
    list_filter = ("created_at", "updated_at")
    search_fields = ("title", "user__username")
    inlines = [MessageInline]
    readonly_fields = ("created_at", "updated_at")


@admin.register(Message)
class MessageAdmin(admin.ModelAdmin):
    list_display = ("session", "sender", "short_content", "created_at")
    list_filter = ("sender", "created_at")
    search_fields = ("content", "session__title", "session__user__username")
    readonly_fields = ("created_at",)

    # Displays a truncated version of the message content in the list view
    @admin.display(description="Content")
    def short_content(self, obj):
        return obj.content[:50] + "..." if len(obj.content) > 50 else obj.content


@admin.register(Document)
class DocumentAdmin(admin.ModelAdmin):
    list_display = ("title", "created_by", "is_archived", "created_at", "updated_at")
    list_filter = ("is_archived", "created_at", "updated_at")
    search_fields = ("title", "content", "created_by__username")
    readonly_fields = ("created_at", "updated_at")