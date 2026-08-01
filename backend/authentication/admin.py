
from django.contrib import admin
from django.contrib.auth.admin import UserAdmin as BaseUserAdmin
from .models import User


@admin.register(User)
class UserAdmin(BaseUserAdmin):
    """
    Custom Django Admin configuration for the DataGuard User model,
    incorporating role and department tracking for Data Stewards and Engineers.
    """
    list_display = ('username', 'email', 'role', 'department', 'is_staff', 'is_superuser')
    list_filter = ('role', 'is_staff', 'is_superuser', 'is_active')
    search_fields = ('username', 'email', 'department')
    ordering = ('username',)

    fieldsets = BaseUserAdmin.fieldsets + (
        ('DataGuard Governance Roles', {'fields': ('role', 'department')}),
    )
    
    add_fieldsets = BaseUserAdmin.add_fieldsets + (
        ('DataGuard Governance Roles', {'fields': ('role', 'department')}),
    )