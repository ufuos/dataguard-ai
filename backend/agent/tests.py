
from unittest.mock import patch
from django.contrib.auth import get_user_model
from django.urls import reverse
from rest_framework import status
from rest_framework.test import APITestCase
from .models import IncidentReport, AgentExecutionLog
from .datahub_client import DataHubManager

User = get_user_model()


class AgentModelTests(APITestCase):
    """Tests for IncidentReport and AgentExecutionLog models."""

    def setUp(self):
        self.user = User.objects.create_user(
            username='steward_user',
            password='Password123!',
            role=User.Role.DATA_STEWARD,
            department='Data Governance'
        )
        self.incident = IncidentReport.objects.create(
            target_urn='urn:li:dataset:(urn:li:dataPlatform:postgres,prod.public.orders,PROD)',
            incident_description='Schema drift in orders table: column renamed customer_id -> user_id',
            created_by=self.user,
            status=IncidentReport.Status.PENDING_APPROVAL
        )

    def test_incident_creation(self):
        self.assertEqual(self.incident.created_by.username, 'steward_user')
        self.assertEqual(self.incident.status, 'PENDING_APPROVAL')
        self.assertIn('orders', str(self.incident))

    def test_execution_log_creation(self):
        log = AgentExecutionLog.objects.create(
            incident=self.incident,
            node_name='generate_fix',
            log_message='Remediation code generated. Execution paused for Human-in-the-Loop Steward Approval.',
            requires_approval=True
        )
        self.assertTrue(log.requires_approval)
        self.assertIsNone(log.is_approved)
        self.assertIn('generate_fix', str(log))


class AgentAPITests(APITestCase):
    """Tests for agent endpoints (/api/agent/run/ and /api/agent/approve/)."""

    def setUp(self):
        self.user = User.objects.create_user(
            username='engineer_user',
            password='Password123!',
            role=User.Role.DATA_ENGINEER
        )
        self.run_url = reverse('run-agent')
        self.approve_url = reverse('approve-fix')

        # Obtain JWT Access Token for requests
        login_response = self.client.post(
            reverse('auth_login'),
            {'username': 'engineer_user', 'password': 'Password123!'},
            format='json'
        )
        self.token = login_response.data['access']
        self.client.credentials(HTTP_AUTHORIZATION=f'Bearer {self.token}')

    def test_run_agent_unauthenticated(self):
        self.client.credentials()  # Clear JWT token
        response = self.client.post(self.run_url, {
            'target_urn': 'urn:li:dataset:(urn:li:dataPlatform:postgres,prod.public.orders,PROD)',
            'incident_description': 'Test incident'
        }, format='json')
        self.assertEqual(response.status_code, status.HTTP_401_UNAUTHORIZED)

    def test_run_agent_missing_fields(self):
        response = self.client.post(self.run_url, {
            'target_urn': 'urn:li:dataset:(urn:li:dataPlatform:postgres,prod.public.orders,PROD)'
        }, format='json')
        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)
        self.assertIn('error', response.data)

    @patch('agent.views.agent_app.stream')
    def test_run_agent_success_stream(self, mock_agent_stream):
        # Mocking LangGraph execution stream
        mock_agent_stream.return_value = [
            {"read_context": {"context": {"name": "orders"}, "logs": ["[STEP 1] Metadata read."]}},
            {"generate_fix": {"generated_fix": "CREATE VIEW...", "requires_approval": True, "logs": ["[STEP 2] SQL generated."]}}
        ]

        payload = {
            'target_urn': 'urn:li:dataset:(urn:li:dataPlatform:postgres,prod.public.orders,PROD)',
            'incident_description': 'Column mismatch'
        }
        response = self.client.post(self.run_url, payload, format='json')
        
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(response['Content-Type'], 'text/event-stream')

    def test_approve_fix_success(self):
        payload = {
            'target_urn': 'urn:li:dataset:(urn:li:dataPlatform:postgres,prod.public.orders,PROD)',
            'approved': True
        }
        response = self.client.post(self.approve_url, payload, format='json')
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(response.data['status'], 'Approved')
        self.assertIn('datahub_status', response.data)

    def test_reject_fix_success(self):
        payload = {
            'target_urn': 'urn:li:dataset:(urn:li:dataPlatform:postgres,prod.public.orders,PROD)',
            'approved': False
        }
        response = self.client.post(self.approve_url, payload, format='json')
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(response.data['status'], 'Rejected')


class DataHubManagerTests(APITestCase):
    """Unit tests for DataHub client integration."""

    def test_datahub_context_fallback(self):
        manager = DataHubManager()
        urn = 'urn:li:dataset:(urn:li:dataPlatform:postgres,prod.public.orders,PROD)'
        context = manager.get_dataset_context(urn)

        self.assertEqual(context['urn'], urn)
        self.assertIn('upstream', context)
        self.assertIn('downstream', context)

    def test_datahub_write_incident_tag_fallback(self):
        manager = DataHubManager()
        urn = 'urn:li:dataset:(urn:li:dataPlatform:postgres,prod.public.orders,PROD)'
        result = manager.write_incident_tag(urn, tag_name='incident_resolved')

        self.assertIn('incident_resolved', result)
        self.assertIn(urn, result)