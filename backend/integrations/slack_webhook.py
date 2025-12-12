import os
import httpx

SLACK_WEBHOOK_URL = os.getenv("SLACK_WEBHOOK_URL")

class SlackWebhookClient:
    def __init__(self, webhook_url: str = SLACK_WEBHOOK_URL):
        self.webhook_url = webhook_url
        self.client = httpx.AsyncClient(timeout=10.0)

    async def send_message(self, text: str, **kwargs):
        payload = {"text": text, **kwargs}
        async with self.client as client:
            resp = await client.post(self.webhook_url, json=payload)
            resp.raise_for_status()
            return resp.status_code

    async def close(self):
        await self.client.aclose()
