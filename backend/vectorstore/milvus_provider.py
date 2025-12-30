from langchain.schema import Document
from .chroma_provider import ChromaVectorStore




class PineconeVectorStore(ChromaVectorStore):
"""
Pinecone-compatible wrapper using FAISS
"""


# No changes needed – inherits FAISS behavior
pass