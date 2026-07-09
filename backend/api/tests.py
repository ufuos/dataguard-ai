import json
from django.urls import reverse
from django.contrib.auth.models import User
from rest_framework.test import APITestCase
from rest_framework import status
from rest_framework.authtoken.models import Token
from unittest.mock import patch
from api.models import ConversationSession, UserProfileMemory, MessageHistory

class OmniMemoryAgentTests(APITestCase):

    def setUp(self):
        # Create a test user and generate an auth token
        self.user = User.objects.create_user(username="testuser", password="securepassword123")
        self.token = Token.objects.create(user=self.user)
        self.client.credentials(HTTP_AUTHORIZATION='Token ' + self.token.key)
        
        # API endpoints
        self.chat_url = reverse('agent-chat-post')

    @patch('api.agent.graph.memory_agent_graph.invoke')
    def test_successful_agent_chat_and_memory_accumulation(self, mock_graph_invoke):
        """
        Verifies that sending a message creates sessions, updates 
        profile memories, and tracks sequential message turns.
        """
        # Mocking the LangGraph execution output
        mock_graph_invoke.return_value = {
            "response": "Hello testuser! I will remember that you prefer Python and Dark Mode.",
            "updated_preferences": {"theme": "dark"},
            "updated_facts": ["User prefers Python development."]
        }

        payload = {
            "session_id": "session_test_99",
            "message": "Hi, I am a developer and I prefer python and dark mode."
        }

        response = self.client.post(self.chat_url, payload, format='json')

        # Check response status code
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertIn("Hello testuser!", response.data["response"])

        # Verify DB Persistence - Session Creation
        session_exists = ConversationSession.objects.filter(session_id="session_test_99", user=self.user).exists()
        self.assertTrue(session_exists)

        # Verify DB Persistence - Message Logging (1 User message + 1 AI response = 2 total)
        session = ConversationSession.objects.get(session_id="session_test_99")
        self.assertEqual(session.messages.count(), 2)

        # Verify DB Persistence - Autonomous Profile updates
        profile = UserProfileMemory.objects.get(user=self.user)
        self.assertEqual(profile.preferences, {"theme": "dark"})
        self.assertIn("User prefers Python development.", profile.accumulated_facts)

    def test_unauthenticated_request_fails(self):
        """Ensures endpoints are strictly guarded by token authorization rules."""
        self.client.credentials() # Clear token credentials
        payload = {
            "session_id": "session_test_100",
            "message": "Hello?"
        }
        response = self.client.post(self.chat_url, payload, format='json')
        self.assertEqual(response.status_code, status.HTTP_401_UNAUTHORIZED)
