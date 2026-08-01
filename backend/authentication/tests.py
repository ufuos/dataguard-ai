
from django.test import TestCase
from django.urls import reverse
from rest_framework import status
from rest_framework.test import APIClient
from authentication.models import User


class AuthenticationModelTests(TestCase):
    """Test suite for the custom User model and role assignments."""

    def test_create_user_with_role(self):
        user = User.objects.create_user(
            username='steward_jane',
            email='jane@dataguard.ai',
            password='Password123!',
            role=User.Role.DATA_STEWARD,
            department='Data Governance'
        )
        self.assertEqual(user.username, 'steward_jane')
        self.assertEqual(user.role, User.Role.DATA_STEWARD)
        self.assertEqual(user.department, 'Data Governance')
        self.assertTrue(user.check_password('Password123!'))

    def test_default_role_assignment(self):
        user = User.objects.create_user(
            username='engineer_bob',
            password='Password123!'
        )
        self.assertEqual(user.role, User.Role.DATA_ENGINEER)


class AuthenticationAPITests(TestCase):
    """Test suite for authentication API endpoints (Register, Login, Token Refresh)."""

    def setUp(self):
        self.client = APIClient()
        self.register_url = reverse('auth_register')
        self.login_url = reverse('auth_login')
        self.refresh_url = reverse('auth_refresh')

        self.user_data = {
            'username': 'alice_dev',
            'email': 'alice@dataguard.ai',
            'password': 'SecurePassword123!',
            'role': User.Role.DATA_ENGINEER,
            'department': 'Data Platform'
        }

    def test_register_user_success(self):
        response = self.client.post(self.register_url, self.user_data, format='json')
        self.assertEqual(response.status_code, status.HTTP_201_CREATED)
        self.assertEqual(response.data['message'], 'User created successfully')
        self.assertTrue(User.objects.filter(username='alice_dev').exists())

    def test_register_user_duplicate_username(self):
        User.objects.create_user(
            username='alice_dev',
            password='Password123!'
        )
        response = self.client.post(self.register_url, self.user_data, format='json')
        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)

    def test_login_success(self):
        User.objects.create_user(
            username='alice_dev',
            password='SecurePassword123!',
            role=User.Role.DATA_ENGINEER
        )
        login_credentials = {
            'username': 'alice_dev',
            'password': 'SecurePassword123!'
        }
        response = self.client.post(self.login_url, login_credentials, format='json')
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertIn('access', response.data)
        self.assertIn('refresh', response.data)

    def test_login_invalid_password(self):
        User.objects.create_user(
            username='alice_dev',
            password='SecurePassword123!'
        )
        login_credentials = {
            'username': 'alice_dev',
            'password': 'WrongPassword!'
        }
        response = self.client.post(self.login_url, login_credentials, format='json')
        self.assertEqual(response.status_code, status.HTTP_401_UNAUTHORIZED)

    def test_token_refresh(self):
        user = User.objects.create_user(
            username='alice_dev',
            password='SecurePassword123!'
        )
        login_response = self.client.post(self.login_url, {
            'username': 'alice_dev',
            'password': 'SecurePassword123!'
        }, format='json')
        
        refresh_token = login_response.data['refresh']
        refresh_response = self.client.post(self.refresh_url, {
            'refresh': refresh_token
        }, format='json')

        self.assertEqual(refresh_response.status_code, status.HTTP_200_OK)
        self.assertIn('access', refresh_response.data)