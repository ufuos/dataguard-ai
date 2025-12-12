import os
import asyncio
import httpx

OPENAI_API_KEY = os.getenv("OPENAI_API_KEY")
OPENAI_API_URL = "https://api.openai.com/v1"

class OpenAIClient:
    def __init__(self, api_key: str = OPENAI_API_KEY):
        self.api_key = api_key
        self.headers = {"Authorization": f"Bearer {self.api_key}"}
        self.client = httpx.AsyncClient(timeout=30.0)

    async def generate_text(self, prompt: str, model: str = "gpt-4", **kwargs):
        payload = {"model": model, "prompt": prompt, **kwargs}
        async with self.client as client:
            resp = await client.post(f"{OPENAI_API_URL}/completions", json=payload, headers=self.headers)
            resp.raise_for_status()
            return resp.json()

    async def close(self):
        await self.client.aclose()
