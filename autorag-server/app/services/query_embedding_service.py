# -----------------------------------------------------------
# CONTRACT ENFORCEMENT (Query Path): APPLYING THE DECORATOR
# -----------------------------------------------------------

from app.utils.decorators import security_masker  # <-- IMPORT STRUCTURAL GUARD


class QueryEmbeddingService:
    """Handles embedding raw search queries into vectors."""

    @security_masker # <-- MANDATORY ENFORCEMENT POINT APPLIED HERE (READ PATH)
    async def get_embedding(self, query_text: str, model: str = "best_model") -> list[float]:
        """
        Generates an embedding vector for the given text.
        The decorator ensures 'query_text' is masked BEFORE calling the actual API embedder.
        """
        # The decorated function receives already masked query_text here.
        print(f"Embedding service received (masked) query: {query_text}")

        if model == "best_model":
            # Core logic for EURI/OpenAI call goes here
            return [0.1] * 768 # Mock vector
        else:
            raise NotImplementedError("Model not configured")
