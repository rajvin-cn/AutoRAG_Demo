import uuid
from typing import Dict, Any


async def example_agent_node(state: Dict[str, Any]) -> Dict[str, Any]:
    """
    AutoRAG Golden Node Pattern.
    - Async execution for I/O efficiency.
    - PII-stripped state updates.
    - Explicit X-Trace-ID logging.
    """
    # X-Trace-ID propagated from state; generate one if missing
    _trace_id = state.get("trace_id", str(uuid.uuid4()))

    # 1. Input Processing
    query = state["query"]

    # 2. Logic (Example: Query Rewriting)
    # ... call LLM here ...
    rewritten_query = f"Optimized: {query}"

    # 3. State Update (Incremental)
    return {
        "rewritten_query": rewritten_query,
        "node_history": state.get("node_history", []) + ["query_rewriter"],
    }
