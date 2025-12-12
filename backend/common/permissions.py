from rest_framework.permissions import BasePermission
from django.contrib.auth import get_user_model

User = get_user_model()


class IsOwner(BasePermission):
    """
    Allows access only to owners of the object.
    """

    def has_object_permission(self, request, view, obj):
        return hasattr(obj, "user") and obj.user == request.user


def is_admin(user: User) -> bool:
    """Check if the user is staff/admin."""
    return user.is_staff or user.is_superuser

def is_authenticated(user: User) -> bool:
    """Check if user is authenticated."""
    return user.is_authenticated

def has_permission(user, permission_codename: str) -> bool:
    """Check if user has a specific permission."""
    return user.has_perm(permission_codename)
