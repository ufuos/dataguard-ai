import os
import httpx

# Example for LangChain API usage
LANGCHAIN_API_URL = os.getenv("LANGCHAIN_API_URL")
LANGCHAIN_API_KEY = os.getenv("LANGCHAIN_API_KEY")

class LangChainProvider:
    def __init__(self, api_url: str = LANGCHAIN_API_URL, api_key: str = LANGCHAIN_API_KEY):
        self.api_url = api_url
        self.api_key = api_key
        self.headers = {"Authorization": f"Bearer {self.api_key}"}
        self.client = httpx.AsyncClient(timeout=60.0)

    async def run_chain(self, chain_name: str, input_data: dict):
        async with self.client as client:
            resp = await client.post(f"{self.api_url}/chains/{chain_name}/run", json=input_data, headers=self.headers)
            resp.raise_for_status()
            return resp.json()

    async def close(self):
        await self.client.aclose()
