# Agent 8: Improver

**Status**: Spec | **Phase**: P8-2 | **Team**: Team 4 + Team 3

---

## Responsibility

Generate at least 3 alternative pipeline hyperparameter variants based on the Diagnoser's failure classification. Score each variant via the Evaluator before recommending. Log all variants and scores to MLflow for experiment traceability.

---

## Input Schema

```python
class ImproverInput(BaseModel):
    pipeline_id: UUID
    run_id: UUID
    organization_id: UUID
    failure_type: Literal[
        "Retrieval Miss",
        "Context Overflow",
        "Hallucination",
        "Answer Incompleteness",
        "Latency Spike"
    ]
    current_config: PipelineConfig
    x_trace_id: str

class PipelineConfig(BaseModel):
    chunk_strategy: str
    chunk_size: int
    child_chunk_size: int
    overlap: int
    k_value: int                 # retrieval top-k
    rerank_top_k: int
    embedding_model: str
    prompt_template_version: str
```

---

## Output Schema

```python
class ImproverOutput(BaseModel):
    pipeline_id: UUID
    run_id: UUID
    organization_id: UUID
    variants_generated: int      # always >= 3
    variants: list[PipelineVariant]
    best_variant: PipelineVariant | None  # highest scoring variant above gate
    recommendation: str          # human-readable summary
    x_trace_id: str

class PipelineVariant(BaseModel):
    variant_id: UUID
    config: PipelineConfig
    unified_score: float
    score_delta: float           # vs. current config score
    mlflow_run_id: str
```

---

## Variant Generation Strategy by Failure Type

| Failure Type            | Hyperparameters to Tune                                                                |
| ----------------------- | -------------------------------------------------------------------------------------- |
| `Retrieval Miss`        | Increase `k_value`; switch `chunk_strategy` to `hierarchical`; reduce `chunk_size`     |
| `Context Overflow`      | Reduce `k_value`; increase `rerank_top_k` selectivity; reduce `token_budget`           |
| `Hallucination`         | Switch prompt template version; add stricter negative constraints; reduce `chunk_size` |
| `Answer Incompleteness` | Increase `chunk_size`; increase `overlap`; increase `k_value`                          |
| `Latency Spike`         | Reduce `rerank_top_k`; switch to faster embedding model variant; reduce `k_value`      |

---

## Failure Modes

| Failure                                 | Classification | Retry Policy                                                           |
| --------------------------------------- | -------------- | ---------------------------------------------------------------------- |
| Evaluator returns error for a variant   | Transient      | Skip variant; log and continue with remaining                          |
| All variants score below current config | Soft failure   | Return output with `best_variant = None`; recommend manual review      |
| MLflow logging failure                  | Transient      | Retry once; do not block variant generation                            |
| LLM variant suggestion unavailable      | Transient      | Fall back to rule-based variant generation (deterministic grid search) |

---

## Telemetry Emitted

| Event                 | When                 | Fields                                                              |
| --------------------- | -------------------- | ------------------------------------------------------------------- |
| Structured log (INFO) | Each variant scored  | `variant_id`, `unified_score`, `score_delta`, `x_trace_id`          |
| Structured log (INFO) | Improvement complete | `variants_generated`, `best_variant.unified_score`, `x_trace_id`    |
| MLflow experiment run | Each variant         | Full `PipelineConfig` + all score components                        |
| PostgreSQL write      | Best variant         | `pipeline_runs.best_variant_id`, `pipeline_runs.best_variant_score` |

---

## Dependencies

- Diagnoser output (`failure_type`, `current_config`)
- Evaluator agent (scores each generated variant)
- MLflow tracking server (logs all variants)
- Claude API (LLM-assisted variant suggestion — primary)
- Deterministic grid search fallback (rule-based — no LLM dependency)
