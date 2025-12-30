# =============================================================================
# File: users/views.py
# =============================================================================
from rest_framework import viewsets, permissions, mixins
from .models import User
from .serializers import UserSerializer, UserCreateSerializer


class IsSelfOrReadOnly(permissions.BasePermission):
    def has_object_permission(self, request, view, obj):
        # Safe methods allowed, otherwise only the user themself
        if request.method in permissions.SAFE_METHODS:
            return True
        return obj == request.user


class UserViewSet(
    mixins.CreateModelMixin,
    mixins.RetrieveModelMixin,
    mixins.UpdateModelMixin,
    mixins.ListModelMixin,
    viewsets.GenericViewSet,
):
    queryset = User.objects.all().order_by("id")
    permission_classes = (
        permissions.IsAuthenticatedOrReadOnly,
        IsSelfOrReadOnly,
    )

    def get_serializer_class(self):
        if self.action == "create":
            return UserCreateSerializer
        return UserSerializer
