import logging
from langchain_openai import OpenAIEmbeddings
from openai import RateLimitError, APIError, APITimeoutError

from .dummy_embeddings import DummyEmbeddings

logger = logging.getLogger(__name__)

class ResilientEmbeddings:
    """
    Wrapper around OpenAI embeddings with automatic fallback to DummyEmbeddings
    when OpenAI fails (rate limits, quota, timeout, or other errors).
    """

    def __init__(
        self,
        model: str = "text-embedding-3-small",
        dim: int = 1536,
    ):
        try:
            self.openai = OpenAIEmbeddings(model=model)
            self.using_fallback = False
            logger.info(f"Using OpenAI embeddings model: {model}")
        except Exception as e:
            logger.warning(f"Failed to initialize OpenAIEmbeddings: {e}")
            self.openai = None
            self.using_fallback = True

        self.fallback = DummyEmbeddings(dim=dim)
        if self.using_fallback:
            logger.info("Using DummyEmbeddings as fallback.")

    def embed_documents(self, texts):
        """
        Embeds a list of texts. Falls back to DummyEmbeddings if OpenAI fails.
        """
        if not self.using_fallback and self.openai:
            try:
                return self.openai.embed_documents(texts)
            except (RateLimitError, APIError, APITimeoutError, Exception) as e:
                logger.warning(f"⚠️ OpenAI embeddings failed: {e}. Switching to fallback.")
                self.using_fallback = True

        return self.fallback.embed_documents(texts)

    def embed_query(self, text):
        """
        Embeds a single query. Falls back to DummyEmbeddings if OpenAI fails.
        """
        if not self.using_fallback and self.openai:
            try:
                return self.openai.embed_query(text)
            except (RateLimitError, APIError, APITimeoutError, Exception) as e:
                logger.warning(f"⚠️ OpenAI embeddings failed: {e}. Switching to fallback.")
                self.using_fallback = True

        return self.fallback.embed_query(text)
