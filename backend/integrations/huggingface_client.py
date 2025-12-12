import os
import httpx

HF_API_TOKEN = os.getenv("HUGGINGFACE_API_TOKEN")
HF_API_URL = "https://api-inference.huggingface.co/models"

class HuggingFaceClient:
    def __init__(self, token: str = HF_API_TOKEN):
        self.token = token
        self.headers = {"Authorization": f"Bearer {self.token}"}
        self.client = httpx.AsyncClient(timeout=60.0)

    async def generate_text(self, model: str, inputs: str, **kwargs):
        payload = {"inputs": inputs, **kwargs}
        async with self.client as client:
            resp = await client.post(f"{HF_API_URL}/{model}", json=payload, headers=self.headers)
            resp.raise_for_status()
            return resp.json()

    async def close(self):
        await self.client.aclose()
