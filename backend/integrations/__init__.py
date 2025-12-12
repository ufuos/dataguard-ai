"""
Async-ready integration clients for AI agents and webhooks.

Usage:
    from integrations import openai_client, huggingface_client
    from integrations import *

This file exposes all clients directly for convenience.
"""
from .openai_client import OpenAIClient
from .huggingface_client import HuggingFaceClient
from .langchain_provider import LangChainProvider
from .slack_webhook import SlackWebhookClient

# Aliases for direct usage
openai_client = OpenAIClient()
huggingface_client = HuggingFaceClient()
langchain_provider = LangChainProvider()
slack_webhook = SlackWebhookClient()

__all__ = [
    "OpenAIClient",
    "openai_client",
    "HuggingFaceClient",
    "huggingface_client",
    "LangChainProvider",
    "langchain_provider",
    "SlackWebhookClient",
    "slack_webhook",
]
