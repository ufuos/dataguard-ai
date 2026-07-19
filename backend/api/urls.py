# api/urls.py
from django.urls import path
from rest_framework_simplejwt.views import TokenRefreshView, TokenVerifyView

from .views import (
    RegisterView,
    LoginView,
    LogoutView,
    IndexView,
    FeaturesView,
    PricingView,
    ChatSessionListCreateView,
    ChatSessionDetailView,
    ChatMessageCreateView,
    QwenAgentChatView,  # Added here
    MemoryView,
    DocumentListCreateView,
    DocumentDetailView,
    DashboardStatsView
)

app_name = "api"

urlpatterns = [
    # ==========================================
    # 1. AUTH API (`authApi.ts` & SimpleJWT Actions)
    # ==========================================
    path('auth/register/', RegisterView.as_view(), name='auth_register'),
    path('auth/login/', LoginView.as_view(), name='auth_login'),
    path('auth/logout/', LogoutView.as_view(), name='auth_logout'),
    path('auth/token/refresh/', TokenRefreshView.as_view(), name='token_refresh'),
    path('auth/token/verify/', TokenVerifyView.as_view(), name='token_verify'),

    # ==========================================
    # 2. SYSTEM STATUS / GENERAL
    # ==========================================
    path('', IndexView.as_view(), name='api_index'),
    path('features/', FeaturesView.as_view(), name='features_list'),
    path('pricing/', PricingView.as_view(), name='pricing_details'),

    # ==========================================
    # 3. CHAT AGENT SYSTEM (`agentApi.ts`)
    # ==========================================
    path('chats/', ChatSessionListCreateView.as_view(), name='chat_list_create'),
    path('chats/<uuid:pk>/', ChatSessionDetailView.as_view(), name='chat_detail_destroy'),
    path('chats/<uuid:session_id>/messages/', ChatMessageCreateView.as_view(), name='chat_message_create'),
    path('agent/chat/', QwenAgentChatView.as_view(), name='qwen-chat'),  # Added here

    # ==========================================
    # 4. MEMORY PERSISTENCE SYSTEM (`memoryApi.ts`)
    # ==========================================
    path('memory/', MemoryView.as_view(), name='user_memory_sync'),

    # ==========================================
    # 5. KNOWLEDGE DOCUMENTS API (`docsApi.ts`)
    # ==========================================
    path('docs/', DocumentListCreateView.as_view(), name='document_list_create'),
    path('docs/<uuid:pk>/', DocumentDetailView.as_view(), name='document_detail_update_destroy'),

    # ==========================================
    # 6. DASHBOARD ANALYTICS SYSTEM (`dashboardApi.ts`)
    # ==========================================
    path('dashboard/stats/', DashboardStatsView.as_view(), name='dashboard_stats'),
]