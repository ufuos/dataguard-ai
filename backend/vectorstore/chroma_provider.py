from __future__ import annotations

import asyncio
import os
from typing import List, Tuple

import faiss
from langchain_core.documents import Document
from langchain_community.vectorstores import FAISS

from .resilient_embeddings import ResilientEmbeddings


class ChromaVectorStore:
    """
    FAISS-backed drop-in replacement for LangChain Chroma
    with automatic embedding fallback and safe initialization.
    """

    def __init__(self, persist_directory: str = "./faiss_store"):
        self.persist_directory = persist_directory
        self.embedding = ResilientEmbeddings()

        os.makedirs(self.persist_directory, exist_ok=True)
        self._lock = asyncio.Lock()

        self.vectordb = self._load_or_create()

    # ------------------------------------------------------------------
    # Internal helpers
    # ------------------------------------------------------------------

    def _index_exists(self) -> bool:
        return os.path.exists(
            os.path.join(self.persist_directory, "index.faiss")
        )

    def _load_or_create(self) -> FAISS:
        """
        Load FAISS index if it exists, otherwise create a safe empty one.
        """
        if self._index_exists():
            return FAISS.load_local(
                self.persist_directory,
                self.embedding,
                allow_dangerous_deserialization=True,
            )

        return self._create_empty_index()

    def _create_empty_index(self) -> FAISS:
        """
        Create an empty FAISS index with the correct embedding dimension.
        """
        dim = len(self.embedding.embed_query("dimension_probe"))
        index = faiss.IndexFlatL2(dim)

        return FAISS(
            embedding_function=self.embedding,
            index=index,
            docstore={},
            index_to_docstore_id={},
        )

    # ------------------------------------------------------------------
    # Public API
    # ------------------------------------------------------------------

    async def add_documents(self, documents: List[Document]) -> None:
        if not documents:
            return

        async with self._lock:
            self.vectordb.add_documents(documents)
            self.vectordb.save_local(self.persist_directory)

    async def asimilarity_search(
        self, query: str, k: int = 4
    ) -> List[Document]:
        async with self._lock:
            return self.vectordb.similarity_search(query, k=k)

    async def asimilarity_search_with_score(
        self, query: str, k: int = 4
    ) -> List[Tuple[Document, float]]:
        async with self._lock:
            return self.vectordb.similarity_search_with_score(query, k=k)
