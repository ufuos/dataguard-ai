import os
import pinecone
from langchain.vectorstores import Pinecone
from langchain.embeddings.openai import OpenAIEmbeddings

PINECONE_API_KEY = os.getenv("PINECONE_API_KEY")
PINECONE_ENV = os.getenv("PINECONE_ENVIRONMENT")
PINECONE_INDEX = os.getenv("PINECONE_INDEX", "wealthwise-index")

pinecone.init(api_key=PINECONE_API_KEY, environment=PINECONE_ENV)

class PineconeVectorStore:
    def __init__(self):
        self.embeddings = OpenAIEmbeddings()
        self.index_name = PINECONE_INDEX
        self.db = Pinecone(index=pinecone.Index(self.index_name), embedding_function=self.embeddings.embed_query)

    def add_documents(self, docs):
        texts = [doc["text"] for doc in docs]
        metadatas = [doc.get("metadata", {}) for doc in docs]
        self.db.add_texts(texts, metadatas=metadatas)

    def query(self, query_text, top_k=5):
        return self.db.similarity_search(query_text, k=top_k)
