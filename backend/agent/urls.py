from django.urls import path
from .views import (
    IncidentListView, 
    IncidentDetailView, 
    RunAgentView, 
    ApproveFixView
)

urlpatterns = [
    path('incidents/', IncidentListView.as_view(), name='incident-list'),
    path('incidents/<uuid:id>/', IncidentDetailView.as_view(), name='incident-detail'),
    path('run/', RunAgentView.as_view(), name='run-agent'),
    path('approve/', ApproveFixView.as_view(), name='approve-fix'),
]