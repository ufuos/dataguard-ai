from langchain.vectorstores import Chroma
from langchain.embeddings.openai import OpenAIEmbeddings
import os

CHROMA_DB_PATH = os.getenv("CHROMA_DB_PATH", "db/chroma")

class ChromaVectorStore:
    def __init__(self):
        self.embeddings = OpenAIEmbeddings()
        self.db = Chroma(persist_directory=CHROMA_DB_PATH, embedding_function=self.embeddings)

    def add_documents(self, docs):
        """
        docs: List of dicts with 'text' and optional 'metadata'
        """
        texts = [doc["text"] for doc in docs]
        metadatas = [doc.get("metadata", {}) for doc in docs]
        self.db.add_texts(texts, metadatas=metadatas)
        self.db.persist()

    def query(self, query_text, top_k=5):
        results = self.db.similarity_search(query_text, k=top_k)
        return results
