# =============================================================================
# File: payments/views.py
# =============================================================================

from rest_framework import viewsets, permissions, status
from rest_framework.response import Response

from .models import Payment
from .serializers import PaymentSerializer, PaymentCreateSerializer


class PaymentViewSet(viewsets.ModelViewSet):
    queryset = Payment.objects.all().order_by("-created_at")
    permission_classes = (permissions.IsAuthenticated,)

    def get_serializer_class(self):
        if self.action == "create":
            return PaymentCreateSerializer
        return PaymentSerializer

    def perform_create(self, serializer):
        serializer.save(
            user=self.request.user,
            status="pending"
        )

    # Example action: mark payment as completed
    # (normally triggered by a payment provider webhook)
    def partial_update(self, request, *args, **kwargs):
        instance = self.get_object()

        status_field = request.data.get("status")
        if status_field:
            instance.status = status_field
            instance.save()
            return Response(
                PaymentSerializer(instance).data,
                status=status.HTTP_200_OK
            )

        return super().partial_update(request, *args, **kwargs)
