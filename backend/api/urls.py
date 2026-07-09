from django.urls import path
from api.views import AgentChatEndpoint, SessionSyncEndpoint

urlpatterns = [
    path('agent/chat/', AgentChatEndpoint.as_view(), name='agent-chat-post'),
    path('agent/session/<str:session_id>/', SessionSyncEndpoint.as_view(), name='agent-session-sync'),
]