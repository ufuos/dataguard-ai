# api/views.py 
from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework import status, generics, permissions
from rest_framework.permissions import AllowAny  # Configurable permission for Qwen Agent
from rest_framework_simplejwt.tokens import RefreshToken
from rest_framework_simplejwt.views import TokenObtainPairView
from django.contrib.auth.models import User
from django.shortcuts import get_object_or_404

from .models import UserMemory, ChatSession, Message, Document
from .serializers import (
    RegisterSerializer, 
    UserMemorySerializer, 
    ChatSessionSerializer, 
    MessageSerializer, 
    DocumentSerializer
)
from .agent.graph import generate_agent_response  # Core Qwen agent logic import

# ==========================================
# 1. AUTH API (`authApi.ts` & Login/Logout)
# ==========================================

class RegisterView(generics.CreateAPIView):
    """
    Registers a new user and returns their registration details.
    """
    queryset = User.objects.all()
    serializer_class = RegisterSerializer
    permission_classes = [permissions.AllowAny]


class LoginView(TokenObtainPairView):
    """
    Standard Login view utilizing SimpleJWT's TokenObtainPairView.
    Takes 'username' and 'password' and returns access/refresh JWTs.
    """
    permission_classes = [permissions.AllowAny]


class LogoutView(APIView):
    """
    Blacklists the user's refresh token to prevent further access.
    """
    permission_classes = [permissions.IsAuthenticated]

    def post(self, request):
        try:
            refresh_token = request.data.get("refresh")
            if not refresh_token:
                return Response({"error": "Refresh token is required"}, status=status.HTTP_400_BAD_REQUEST)
                
            token = RefreshToken(refresh_token)
            token.blacklist()
            return Response({"message": "Successfully logged out"}, status=status.HTTP_205_RESET_CONTENT)
        except Exception as e:
            return Response({"error": "Invalid or already blacklisted refresh token"}, status=status.HTTP_400_BAD_REQUEST)


# ==========================================
# 2. INDEX API (`indexApi.ts`)
# ==========================================
class IndexView(APIView):
    permission_classes = [permissions.AllowAny]

    def get(self, request):
        return Response({
            "status": "healthy",
            "version": "1.0.0",
            "service": "AI Backend Agent Platform API"
        })


# ==========================================
# 3. FEATURES & PRICING (`featuresApi.ts`, `pricingApi.ts`)
# ==========================================
class FeaturesView(APIView):
    permission_classes = [permissions.AllowAny]

    def get(self, request):
        return Response([
            {"id": "agent_chat", "name": "AI Agent Chat", "description": "Interactive chatbot powered by contextual memory."},
            {"id": "doc_mgmt", "name": "Document Management", "description": "Keep markdown notes and read-only instructions secure."},
            {"id": "smart_memory", "name": "Context Memory Engine", "description": "Persist settings dynamically across logins."}
        ])


class PricingView(APIView):
    permission_classes = [permissions.AllowAny]

    def get(self, request):
        return Response({
            "currency": "USD",
            "tiers": [
                {"name": "Free", "price": 0, "features": ["Basic Chat", "10 documents"]},
                {"name": "Pro", "price": 20, "features": ["Unlimited Chat", "Advanced Memory Engine", "Full Dashboard Analytics"]}
            ]
        })


# ==========================================
# 4. CHAT AGENT API (`agentApi.ts`)
# ==========================================

class QwenAgentChatView(APIView):
    """
    Direct endpoint to interact with the Qwen Agent graph.
    """
    permission_classes = [AllowAny]  # Update based on your auth preferences

    def post(self, request):
        user_message = request.data.get("message")
        if not user_message:
            return Response({"error": "Message is required"}, status=status.HTTP_400_BAD_REQUEST)
            
        try:
            # Generate response from Qwen
            ai_response = generate_agent_response(user_message)
            return Response({"response": ai_response}, status=status.HTTP_200_OK)
        except Exception as e:
            return Response({"error": str(e)}, status=status.HTTP_500_INTERNAL_SERVER_ERROR)


class ChatSessionListCreateView(generics.ListCreateAPIView):
    """
    Lists only the authenticated user's chat sessions, or creates a new one.
    """
    serializer_class = ChatSessionSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        return ChatSession.objects.filter(user=self.request.user).order_by("-created_at")

    def perform_create(self, serializer):
        serializer.save(user=self.request.user)


class ChatSessionDetailView(generics.RetrieveDestroyAPIView):
    """
    Allows a user to retrieve a specific chat session's metadata or delete it.
    """
    serializer_class = ChatSessionSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        return ChatSession.objects.filter(user=self.request.user)


class ChatMessageCreateView(APIView):
    """
    Appends a new user message to a specific session and generates a mock AI agent reply.
    """
    permission_classes = [permissions.IsAuthenticated]

    def post(self, request, session_id):
        # Fetch only the session belonging to the user
        session = get_object_or_404(ChatSession, id=session_id, user=request.user)

        user_message_text = request.data.get("content")
        if not user_message_text:
            return Response({"error": "Content field cannot be empty"}, status=status.HTTP_400_BAD_REQUEST)

        # 1. Save User Message
        user_msg = Message.objects.create(session=session, sender="user", content=user_message_text)

        # 2. Optional: Retrieve context from UserMemory to ground your agent's response
        try:
            memory = UserMemory.objects.get(user=request.user)
            context = memory.context_data
        except UserMemory.DoesNotExist:
            context = {}

        # 3. MOCK AI AGENT REPLY
        agent_reply_text = f"I received: '{user_message_text}'. Based on your profile context, how else can I help?"
        agent_msg = Message.objects.create(session=session, sender="agent", content=agent_reply_text)

        return Response({
            "user_message": MessageSerializer(user_msg).data,
            "agent_response": MessageSerializer(agent_msg).data
        }, status=status.HTTP_201_CREATED)


# ==========================================
# 5. MEMORY API (`memoryApi.ts`)
# ==========================================
class MemoryView(APIView):
    """
    Retrieves or updates the User's persistent AI context state.
    """
    permission_classes = [permissions.IsAuthenticated]

    def get(self, request):
        memory, created = UserMemory.objects.get_or_create(user=request.user)
        serializer = UserMemorySerializer(memory)
        return Response(serializer.data)

    def post(self, request):
        memory, created = UserMemory.objects.get_or_create(user=request.user)
        
        # Pull incoming payload and update model field
        context_data = request.data.get("context_data")
        if context_data is not None:
            memory.context_data = context_data
            memory.save()
            
        serializer = UserMemorySerializer(memory)
        return Response(serializer.data, status=status.HTTP_200_OK)


# ==========================================
# 6. DOCS API (`docsApi.ts`)
# ==========================================
class DocumentListCreateView(generics.ListCreateAPIView):
    """
    Authenticated users can list and create shared documents. Anonymous users can read only.
    """
    queryset = Document.objects.all()
    serializer_class = DocumentSerializer
    permission_classes = [permissions.IsAuthenticatedOrReadOnly]

    def perform_create(self, serializer):
        serializer.save(created_by=self.request.user)


class DocumentDetailView(generics.RetrieveUpdateDestroyAPIView):
    """
    Permits reading/updating/deleting documents.
    Safety tip: Override perform_update/destroy to prevent unauthorized editing of others' documents.
    """
    queryset = Document.objects.all()
    serializer_class = DocumentSerializer
    permission_classes = [permissions.IsAuthenticatedOrReadOnly]

    def perform_update(self, serializer):
        # Prevent non-authors from changing documents unless they are superusers
        instance = self.get_object()
        if instance.created_by != self.request.user and not self.request.user.is_superuser:
            raise permissions.exceptions.PermissionDenied("You do not have permission to edit this document.")
        serializer.save()

    def perform_destroy(self, instance):
        if instance.created_by != self.request.user and not self.request.user.is_superuser:
            raise permissions.exceptions.PermissionDenied("You do not have permission to delete this document.")
        instance.delete()


# ==========================================
# 7. DASHBOARD API (`dashboardApi.ts`)
# ==========================================
class DashboardStatsView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def get(self, request):
        # Scoped counts relative to the active user session
        chat_count = ChatSession.objects.filter(user=request.user).count()
        doc_count = Document.objects.count()
        
        return Response({
            "user": request.user.username,
            "metrics": {
                "total_chats_initiated": chat_count,
                "global_shared_documents": doc_count,
                "api_usage_percent": 34.5
            }
        })