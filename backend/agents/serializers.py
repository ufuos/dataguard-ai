# agents/serializers.py
from rest_framework import serializers
from django.contrib.auth import get_user_model
from typing import Any

from . import models

User = get_user_model()

class AgentSerializer(serializers.ModelSerializer):
    """
    Full serializer for read operations. Adjust fields to match your Agent model.
    """
    owner = serializers.PrimaryKeyRelatedField(read_only=True)
    last_run_at = serializers.DateTimeField(read_only=True)

    class Meta:
        model = models.Agent
        # include the fields your model exposes; adjust as necessary
        fields = [
            "id",
            "name",
            "description",
            "owner",
            "config",        # JSONField for agent configuration / prompts / tools
            "status",        # e.g. 'idle', 'running', 'error', 'completed'
            "last_run_at",
            "last_run_output",  # optional text field to store last output/log
            "created_at",
            "updated_at",
        ]
        read_only_fields = ["id", "owner", "last_run_at", "created_at", "updated_at", "last_run_output"]

class AgentCreateSerializer(serializers.ModelSerializer):
    """
    Serializer used for create/update operations: validates config and basic fields.
    """
    owner = serializers.HiddenField(default=serializers.CurrentUserDefault())

    class Meta:
        model = models.Agent
        fields = [
            "id",
            "name",
            "description",
            "config",
            "owner",
        ]
        read_only_fields = ["id"]

    def validate_name(self, value: str) -> str:
        if len(value.strip()) == 0:
            raise serializers.ValidationError("Agent name cannot be empty.")
        return value

    def validate_config(self, value: Any) -> Any:
        """
        Basic validation for config. Expand with schema checks as needed.
        """
        if not isinstance(value, dict):
            raise serializers.ValidationError("Config must be a JSON object (dict).")
        # Example required keys check (customize for your agent)
        if "prompt" not in value and "steps" not in value:
            # don't require strongly — just warn or enforce depending on your domain
            raise serializers.ValidationError("Config should contain either 'prompt' or 'steps'.")
        return value

    def create(self, validated_data):
        # owner is automatically set from HiddenField -> CurrentUserDefault
        return super().create(validated_data)

    def update(self, instance, validated_data):
        return super().update(instance, validated_data)

class AgentRunSerializer(serializers.Serializer):
    """
    Simple serializer for run action payload (for POST /agents/{id}/run/).
    You can include runtime overrides, input text, or options here.
    """
    input = serializers.CharField(required=False, allow_blank=True)
    max_steps = serializers.IntegerField(required=False, min_value=1)
    run_async = serializers.BooleanField(required=False, default=True)

    def validate(self, attrs):
        # Add any cross-field validation here
        return attrs
