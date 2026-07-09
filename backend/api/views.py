from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated
from rest_framework import status
from langchain_core.messages import HumanMessage, AIMessage

from api.serializers import ChatPayloadSerializer, SessionDetailSerializer
from api.models import ConversationSession, MessageHistory, UserProfileMemory
from api.agent.graph import memory_agent_graph

class AgentChatEndpoint(APIView):
    permission_classes = [IsAuthenticated]

    def post(self, request, *args, **kwargs):
        serializer = ChatPayloadSerializer(data=request.data)
        if not serializer.is_valid():
            return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)
            
        session_id = serializer.validated_data['session_id']
        user_message = serializer.validated_data['message']
        
        # 1. Access Session thread
        session, _ = ConversationSession.objects.get_or_create(
            session_id=session_id, 
            defaults={'user': request.user}
        )
        
        # 2. Strict limited context window allocation (Retrieve last 10 turns to avoid context overflow)
        historical_turns = MessageHistory.objects.filter(session=session).order_by('-timestamp')[:10]
        graph_messages = []
        for record in reversed(historical_turns):
            if record.role == 'user':
                graph_messages.append(HumanMessage(content=record.content))
            elif record.role == 'assistant':
                graph_messages.append(AIMessage(content=record.content))
                
        # Append current user event
        graph_messages.append(HumanMessage(content=user_message))
        
        # 3. Formulate input execution frame
        execution_frame = {
            "messages": graph_messages,
            "user_id": request.user.id,
            "session_id": session_id,
            "existing_preferences": {},
            "existing_facts": [],
            "updated_preferences": {},
            "updated_facts": [],
            "response": ""
        }
        
        # Invoke Graph Pipeline
        final_state = memory_agent_graph.invoke(execution_frame)
        ai_reply = final_state.get("response")
        
        # 4. Save updates and evictions to DB
        profile, _ = UserProfileMemory.objects.get_or_create(user=request.user)
        profile.preferences = final_state.get("updated_preferences", profile.preferences)
        profile.accumulated_facts = final_state.get("updated_facts", profile.accumulated_facts)
        profile.save()
        
        # Update thread history records
        MessageHistory.objects.create(session=session, role='user', content=user_message)
        MessageHistory.objects.create(session=session, role='assistant', content=ai_reply)
        
        return Response({
            "response": ai_reply,
            "profile_memory": {
                "preferences": profile.preferences,
                "accumulated_facts": profile.accumulated_facts
            }
        }, status=status.HTTP_200_OK)


class SessionSyncEndpoint(APIView):
    """Allows frontends to recover history matrices seamlessly across client reloads."""
    permission_classes = [IsAuthenticated]

    def get(self, request, session_id, *args, **kwargs):
        try:
            session = ConversationSession.objects.get(session_id=session_id, user=request.user)
            serializer = SessionDetailSerializer(session)
            return Response(serializer.data, status=status.HTTP_200_OK)
        except ConversationSession.DoesNotExist:
            return Response({"error": "Session target not tracked"}, status=status.HTTP_404_NOT_FOUND)