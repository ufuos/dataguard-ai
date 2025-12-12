# agents/views.py
from rest_framework import viewsets, status
from rest_framework.decorators import action
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated
from rest_framework.views import APIView
from django.shortcuts import get_object_or_404
from django.db import transaction

from . import models, serializers
from .tasks import run_agent_task
from vectorstore.utils import get_vectorstore_provider
from safety.guardrails import AIGuardrails

vectorstore = get_vectorstore_provider()
guardrails = AIGuardrails()


def run_agent_response(user_input: str):
    """
    Example function to validate and generate an AI response using guardrails.
    """
    # Generate AI output (replace this with actual LLM or agent call)
    ai_response = "Some AI-generated output..."
    # Enforce safety/guardrails on the AI response
    safe_response = guardrails.enforce(ai_response)
    return safe_response


class AgentViewSet(viewsets.ModelViewSet):
    """
    Standard ModelViewSet for Agents.

    - list/retrieve -> AgentSerializer
    - create/update -> AgentCreateSerializer
    - custom action `run` to trigger the agent execution (synchronously or via Celery)
    """
    queryset = models.Agent.objects.all()
    permission_classes = [IsAuthenticated]

    def get_serializer_class(self):
        if self.action in ("create", "update", "partial_update"):
            return serializers.AgentCreateSerializer
        elif self.action == "run":
            return serializers.AgentRunSerializer
        return serializers.AgentSerializer

    def perform_create(self, serializer):
        # Ensure owner is set (if not using HiddenField in serializer)
        if not getattr(serializer, "validated_data", None) or "owner" not in serializer.validated_data:
            serializer.save(owner=self.request.user)
        else:
            serializer.save()

    def get_queryset(self):
        # Return only agents the user owns or is allowed to see. Adjust depending on your permissions.
        user = self.request.user
        if user.is_staff:
            return self.queryset
        return self.queryset.filter(owner=user)

    @action(detail=True, methods=["post"], url_path="run")
    def run(self, request, pk=None):
        """
        Trigger running an agent. Accepts optional payload handled by AgentRunSerializer.
        By default this enqueues a Celery task. If the client sets run_async=false, attempts a short synchronous
        execution (not recommended for heavy or long-running tasks).
        """
        agent = get_object_or_404(self.get_queryset(), pk=pk)

        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        payload = serializer.validated_data

        # Example permission / ownership check
        if agent.owner != request.user and not request.user.is_staff:
            return Response({"detail": "You don't have permission to run this agent."}, status=status.HTTP_403_FORBIDDEN)

        run_async = payload.get("run_async", True)

        if run_async:
            # enqueue Celery task
            # Task gets the agent ID and the current user id for auditing / context
            task = run_agent_task.delay(agent.id, request.user.id, payload.get("input"), payload.get("max_steps"))
            return Response({"task_id": task.id, "status": "queued"}, status=status.HTTP_202_ACCEPTED)
        else:
            # small synchronous run for demo purposes (capped / safe).
            # This is not suitable for long-running operations.
            from .tasks import run_agent_sync
            try:
                result = run_agent_sync(agent.id, request.user.id, payload.get("input"), payload.get("max_steps"))
                return Response({"status": "completed", "result": result}, status=status.HTTP_200_OK)
            except Exception as exc:
                return Response({"status": "error", "detail": str(exc)}, status=status.HTTP_500_INTERNAL_SERVER_ERROR)


class QueryVectorStoreView(APIView):
    def post(self, request):
        query = request.data.get("query")
        top_k = int(request.data.get("top_k", 5))
        results = vectorstore.query(query, top_k)
        return Response({"results": results})
