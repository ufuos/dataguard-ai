from django.contrib import admin
# Change 'memory_agent' to your actual models
from .models import UserProfileMemory, ConversationSession, MessageHistory

# Register your models so they show up beautifully in the Django Admin dashboard
@admin.register(UserProfileMemory)
class UserProfileMemoryAdmin(admin.ModelAdmin):
    list_display = ('user', 'updated_at')
    search_fields = ('user__username', 'accumulated_facts')

@admin.register(ConversationSession)
class ConversationSessionAdmin(admin.ModelAdmin):
    list_display = ('session_id', 'user', 'created_at', 'updated_at')
    search_fields = ('session_id', 'user__username')

@admin.register(MessageHistory)
class MessageHistoryAdmin(admin.ModelAdmin):
    list_display = ('session', 'role', 'timestamp')
    list_filter = ('role', 'timestamp')
