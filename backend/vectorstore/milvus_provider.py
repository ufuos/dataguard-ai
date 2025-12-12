import os
from pymilvus import (
    connections, Collection, CollectionSchema, FieldSchema, DataType
)
from langchain.embeddings.openai import OpenAIEmbeddings

MILVUS_HOST = os.getenv("MILVUS_HOST", "localhost")
MILVUS_PORT = os.getenv("MILVUS_PORT", "19530")
MILVUS_COLLECTION = os.getenv("MILVUS_COLLECTION", "wealthwise_collection")

class MilvusVectorStore:
    def __init__(self):
        self.embeddings = OpenAIEmbeddings()
        connections.connect(alias="default", host=MILVUS_HOST, port=MILVUS_PORT)

        # Define schema if collection doesn't exist
        if MILVUS_COLLECTION not in [c.name for c in connections.get_connection().list_collections()]:
            fields = [
                FieldSchema(name="id", dtype=DataType.INT64, is_primary=True, auto_id=True),
                FieldSchema(name="vector", dtype=DataType.FLOAT_VECTOR, dim=1536),
                FieldSchema(name="metadata", dtype=DataType.JSON)
            ]
            schema = CollectionSchema(fields, description="WealthWise Milvus collection")
            self.collection = Collection(name=MILVUS_COLLECTION, schema=schema)
        else:
            self.collection = Collection(MILVUS_COLLECTION)

    def add_documents(self, docs):
        vectors = [self.embeddings.embed_query(doc["text"]) for doc in docs]
        metadatas = [doc.get("metadata", {}) for doc in docs]
        self.collection.insert([vectors, metadatas])

    def query(self, query_text, top_k=5):
        query_vector = self.embeddings.embed_query(query_text)
        results = self.collection.search(
            data=[query_vector],
            anns_field="vector",
            param={"metric_type": "IP", "params": {"nprobe": 10}},
            limit=top_k,
            expr=None
        )
        return results
