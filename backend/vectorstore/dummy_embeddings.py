import hashlib
import numpy as np
from typing import List

class DummyEmbeddings:
    """
    Safe fallback embeddings when OpenAI quota is exceeded.
    Produes deterministic vectors so FAISS works correctly.
    """

    def __init__(self, dim: int = 1536):
        self.dim = dim

    def _hash_to_vector(self, text: str) -> List[float]:
        digest = hashlib.sha256(text.encode("utf-8")).digest()
        vec = np.frombuffer(digest, dtype=np.uint8).astype(np.float32)
        vec = np.tile(vec, int(self.dim / len(vec)) + 1)[: self.dim]
        return (vec / 255.0).tolist()

    def embed_documents(self, texts: List[str]) -> List[List[float]]:
        return [self._hash_to_vector(t) for t in texts]

    def embed_query(self, text: str) -> List[float]:
        return self._hash_to_vector(text)
