# 🛡️ AutoRAG ARCHITECT: 9-AGENT LOOP 🛡️

## 🚀 v3.0 ENGINEERING SYSTEM 🚀

---

# AutoRAG Engineering Provenance

**Project Leads**: Mahesh Kumar, Bhavesh Patel
**Project Mentor**: Vikas Kumar
**Project Guide**: Sudhanshu Kumar, Euron Consulting
**Status**: v3.0 SOT Aligned | **Updated**: 17-May-2026 17:01 (IST)

---

---

paths:

- autorag-server/\*\*

---

# Backend Python Rules

Apply these rules when editing Python backend files.

## Architecture

- Follow existing service boundaries strictly.
- Use async/await everywhere — this is a real-time system.
- Use dependency injection via FastAPI `Depends()` over global state.
- Keep functions focused, testable, and under 30 lines.

## Code style

- Use type hints on all function signatures and return types.
- Prefer explicit DTOs/Pydantic schemas over loose dictionaries.
- Add docstrings for non-obvious service and repository functions.
- Use clear, descriptive names for repository methods (e.g., `find_tickets_by_customer_id`).

## Patterns

- Never place business logic in route handlers — delegate to services.
- Use repository pattern for all database access.
- Use adapter pattern for all third-party integrations.
- Raise domain-specific exceptions, not generic ones.
- Return structured API responses with consistent error formats.

## Async and performance

- Never use blocking I/O in async handlers.
- Use `asyncio.gather()` for concurrent independent operations.
- Offload heavy processing (embeddings, transcription) to LangGraph background workers via Redis task queue.
- Use Redis for caching hot paths (customer context, knowledge base lookups).

## Agent Logic (9-Agent LangGraph Loop)

- **Diagnoser**: Must classify failures into 5 types: `Retrieval Miss`, `Context Overflow`, `Hallucination`, `Answer Incompleteness`, `Latency Spike`.
- **Improver**: Generates variants by tuning hyperparameters (chunk size, overlap, k-value) or prompt templates.
- **Evaluator**: Uses the weighted Unified Score formula.

## Naming Conventions

- Variables/Functions: `snake_case`.
- Classes: `PascalCase`.
- Constants: `UPPER_SNAKE_CASE`.
- Private members: `_prefix_with_underscore`.

## Logging and Error Handling

- Use structured JSON logging with correlation IDs.
- Log service-level decisions, not raw data.
- Never log PII, tokens, or credentials.
- Use `DomainException` for all business logic errors.
- HTTP 400 for validation; 401/403 for auth; 404 for missing; 500 only for unexpected.
- Return consistent error payload: `{ "code": "ERR_NAME", "message": "human-friendly", "request_id": "uuid" }`.
