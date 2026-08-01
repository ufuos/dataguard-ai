import json
from django.http import StreamingHttpResponse
from rest_framework import status, generics
from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated
from drf_spectacular.utils import extend_schema, OpenApiResponse

from .models import Incident, ExecutionLog
from .serializers import (
    IncidentSerializer, 
    RunAgentRequestSerializer, 
    ApproveFixRequestSerializer
)
from .graph import agent_app
from .datahub_client import DataHubManager


class IncidentListView(generics.ListAPIView):
    """Lists all data incidents logged in DataGuard AI."""
    permission_classes = [IsAuthenticated]
    serializer_class = IncidentSerializer
    queryset = Incident.objects.all()


class IncidentDetailView(generics.RetrieveAPIView):
    """Retrieves a single incident record with its complete step-by-step execution history."""
    permission_classes = [IsAuthenticated]
    serializer_class = IncidentSerializer
    queryset = Incident.objects.all()
    lookup_field = 'id'


class RunAgentView(APIView):
    """
    Executes the LangGraph Multi-Agent auto-healing process.
    Returns a Server-Sent Events (SSE) stream yielding execution status and generated fixes in real-time.
    """
    permission_classes = [IsAuthenticated]

    @extend_schema(
        request=RunAgentRequestSerializer,
        responses={200: OpenApiResponse(description="Server-Sent Events (SSE) stream.")}
    )
    def post(self, request):
        serializer = RunAgentRequestSerializer(data=request.data)
        if not serializer.is_valid():
            return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

        target_urn = serializer.validated_data['target_urn']
        incident_description = serializer.validated_data['incident_description']
        severity = serializer.validated_data.get('severity', Incident.Severity.HIGH)

        # Create persistent Incident DB Record
        incident = Incident.objects.create(
            target_urn=target_urn,
            title=f"Incident: {target_urn.split(',')[-1].replace(')', '') if ',' in target_urn else target_urn}",
            description=incident_description,
            severity=severity,
            status=Incident.Status.ANALYZING,
            created_by=request.user
        )

        def event_stream():
            initial_state = {
                "target_urn": target_urn,
                "incident_description": incident_description,
                "context": {},
                "generated_fix": "",
                "requires_approval": False,
                "is_approved": None,
                "datahub_status": "",
                "logs": []
            }

            # Stream LangGraph Node Iterations
            for event in agent_app.stream(initial_state):
                for node_name, output in event.items():
                    logs = output.get("logs", [])
                    last_log = logs[-1] if logs else f"Executing node: {node_name}"

                    # Log execution step to Database
                    ExecutionLog.objects.create(
                        incident=incident,
                        node_name=node_name,
                        log_message=last_log
                    )

                    # Update Incident state if fix generated
                    if "generated_fix" in output and output["generated_fix"]:
                        incident.generated_sql = output["generated_fix"]
                        incident.lineage_snapshot = output.get("context", {})
                        incident.status = Incident.Status.AWAITING_APPROVAL
                        incident.save()

                    payload = {
                        "incident_id": str(incident.id),
                        "node": node_name,
                        "output": output,
                        "status": incident.status
                    }
                    yield f"data: {json.dumps(payload)}\n\n"

        return StreamingHttpResponse(event_stream(), content_type="text/event-stream")


class ApproveFixView(APIView):
    """
    Human-in-the-Loop (HITL) approval endpoint.
    Triggers DataHub write-back upon steward confirmation.
    """
    permission_classes = [IsAuthenticated]

    @extend_schema(
        request=ApproveFixRequestSerializer,
        responses={200: OpenApiResponse(description="Human approval processed.")}
    )
    def post(self, request):
        serializer = ApproveFixRequestSerializer(data=request.data)
        if not serializer.is_valid():
            return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

        incident_id = serializer.validated_data['incident_id']
        approved = serializer.validated_data['approved']
        notes = serializer.validated_data.get('approval_notes', '')

        try:
            incident = Incident.objects.get(id=incident_id)
        except Incident.DoesNotExist:
            return Response({"error": "Incident not found."}, status=status.HTTP_404_NOT_FOUND)

        incident.approved_by = request.user
        incident.approval_notes = notes

        if approved:
            dh = DataHubManager()
            write_back_result = dh.write_incident_tag(incident.target_urn, tag_name="incident_resolved")

            incident.status = Incident.Status.RESOLVED
            incident.save()

            ExecutionLog.objects.create(
                incident=incident,
                node_name="write_back_approval",
                log_message=f"Approved by Steward ({request.user.username}). DataHub result: {write_back_result}"
            )

            return Response({
                "message": "Remediation approved and write-back executed.",
                "incident": IncidentSerializer(incident).data,
                "datahub_status": write_back_result
            }, status=status.HTTP_200_OK)

        else:
            incident.status = Incident.Status.REJECTED
            incident.save()

            ExecutionLog.objects.create(
                incident=incident,
                node_name="write_back_rejection",
                log_message=f"Rejected by Steward ({request.user.username}). Notes: {notes}"
            )

            return Response({
                "message": "Remediation rejected by Data Steward.",
                "incident": IncidentSerializer(incident).data
            }, status=status.HTTP_200_OK)
