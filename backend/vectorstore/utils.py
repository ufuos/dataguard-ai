import os
from dotenv import load_dotenv
from typing import Optional

load_dotenv()

VECTORSTORE_TYPE = os.getenv("VECTORSTORE_TYPE", "chroma")  # chroma | pinecone | milvus

def get_vectorstore_provider():
    """
    Returns the appropriate vectorstore provider based on environment variable.
    """
    if VECTORSTORE_TYPE == "chroma":
        from .chroma_provider import ChromaVectorStore
        return ChromaVectorStore()
    elif VECTORSTORE_TYPE == "pinecone":
        from .pinecone_provider import PineconeVectorStore
        return PineconeVectorStore()
    elif VECTORSTORE_TYPE == "milvus":
        from .milvus_provider import MilvusVectorStore
        return MilvusVectorStore()
    else:
        raise ValueError(f"Unsupported VECTORSTORE_TYPE: {VECTORSTORE_TYPE}")
