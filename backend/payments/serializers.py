# =============================================================================
# File: payments/serializers.py
# =============================================================================
from rest_framework import serializers
from .models import Payment


class PaymentSerializer(serializers.ModelSerializer):
    user = serializers.PrimaryKeyRelatedField(read_only=True)

    class Meta:
        model = Payment
        fields = (
            "id",
            "user",
            "amount",
            "currency",
            "provider",
            "provider_reference",
            "status",
            "metadata",
            "created_at",
        )
        read_only_fields = (
            "id",
            "user",
            "status",
            "created_at",
        )


class PaymentCreateSerializer(serializers.ModelSerializer):
    class Meta:
        model = Payment
        fields = (
            "id",
            "amount",
            "currency",
            "provider",
            "metadata",
        )
