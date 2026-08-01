from rest_framework import serializers
from .models import Incident, ExecutionLog


class ExecutionLogSerializer(serializers.ModelSerializer):
    class Meta:
        model = ExecutionLog
        fields = ('id', 'node_name', 'log_message', 'timestamp')


class IncidentSerializer(serializers.ModelSerializer):
    execution_logs = ExecutionLogSerializer(many=True, read_only=True)
    created_by_username = serializers.ReadOnlyField(source='created_by.username')
    approved_by_username = serializers.ReadOnlyField(source='approved_by.username')

    class Meta:
        model = Incident
        fields = (
            'id', 'target_urn', 'title', 'description', 'status', 
            'severity', 'generated_sql', 'lineage_snapshot', 
            'created_by_username', 'approved_by_username', 
            'approval_notes', 'execution_logs', 'created_at', 'updated_at'
        )


class RunAgentRequestSerializer(serializers.Serializer):
    target_urn = serializers.CharField(
        required=True, 
        max_length=512,
        help_text="Target DataHub Dataset URN to inspect and heal."
    )
    incident_description = serializers.CharField(
        required=True,
        help_text="Summary or trace of the pipeline failure or schema drift."
    )
    severity = serializers.ChoiceField(
        choices=Incident.Severity.choices, 
        default=Incident.Severity.HIGH
    )


class ApproveFixRequestSerializer(serializers.Serializer):
    incident_id = serializers.UUIDField(
        required=True,
        help_text="UUID of the incident awaiting steward approval."
    )
    approved = serializers.BooleanField(
        required=True,
        help_text="Set to True to approve SQL fix and trigger DataHub write-back."
    )
    approval_notes = serializers.CharField(
        required=False, 
        allow_blank=True,
        help_text="Optional comments or governance reasoning."
    )