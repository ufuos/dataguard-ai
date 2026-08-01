from django.contrib import admin
from .models import Incident, ExecutionLog, IncidentReport, AgentExecutionLog


class ExecutionLogInline(admin.TabularInline):
    model = ExecutionLog
    extra = 0
    readonly_fields = ('id', 'node_name', 'log_message', 'timestamp')
    can_delete = False


@admin.register(Incident)
class IncidentAdmin(admin.ModelAdmin):
    list_display = ('title', 'severity', 'status', 'target_urn', 'created_by', 'created_at')
    list_filter = ('status', 'severity', 'created_at')
    search_fields = ('title', 'target_urn', 'description')
    readonly_fields = ('id', 'created_at', 'updated_at')
    inlines = [ExecutionLogInline]
    fieldsets = (
        ('Overview', {
            'fields': ('id', 'title', 'target_urn', 'severity', 'status', 'description')
        }),
        ('Remediation Artifacts', {
            'fields': ('generated_sql', 'lineage_snapshot')
        }),
        ('Governance & HITL Audit', {
            'fields': ('created_by', 'approved_by', 'approval_notes')
        }),
        ('Timestamps', {
            'fields': ('created_at', 'updated_at')
        }),
    )


@admin.register(ExecutionLog)
class ExecutionLogAdmin(admin.ModelAdmin):
    list_display = ('incident', 'node_name', 'short_log', 'timestamp')
    list_filter = ('node_name', 'timestamp')
    search_fields = ('log_message', 'incident__title')
    readonly_fields = ('id', 'incident', 'node_name', 'log_message', 'timestamp')

    def short_log(self, obj):
        return obj.log_message[:80] + '...' if len(obj.log_message) > 80 else obj.log_message
    short_log.short_description = 'Log Excerpt'