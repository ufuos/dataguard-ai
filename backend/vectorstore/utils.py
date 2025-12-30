import os

def get_vectorstore_provider():
    """
    Central switch for vectorstore backend
    """
    backend = os.getenv("VECTORSTORE_BACKEND", "faiss").lower()

    if backend in {"chroma", "faiss"}:
        from .chroma_provider import ChromaVectorStore
        return ChromaVectorStore()

    if backend == "milvus":
        from .milvus import MilvusVectorStore
        return MilvusVectorStore()

    if backend == "pinecone":
        from .pinecone_provider import PineconeVectorStore
        return PineconeVectorStore()

    raise ValueError(f"Unsupported vectorstore backend: {backend}")
