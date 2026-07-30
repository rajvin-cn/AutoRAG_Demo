/**
 * MLflow linking helpers (30-Jul-2026 observability restructure).
 *
 * The backend does not persist an MLflow run_id anywhere the frontend can
 * read (app/services/mlflow_service.py creates one via mlflow.start_run(),
 * but it's never written back onto the EvaluationRun row or returned by any
 * route/schema — confirmed by reading app/routes/experiments.py). Building a
 * per-run deep link would mean guessing at MLflow's internal URL query-param
 * syntax, which this codebase's "never fabricate" discipline rules out.
 *
 * What IS real and derivable client-side: the experiment name, which is a
 * pure deterministic function of pipeline_id (mlflow_service.py's
 * _experiment_name()). This lets us link to the real MLflow UI root and show
 * the exact experiment name a user needs to search for — honest, not a guess.
 */

export const MLFLOW_URL = process.env.NEXT_PUBLIC_MLFLOW_URL ?? "http://localhost:5000";

/** Mirrors app/services/mlflow_service.py::MLflowService._experiment_name() exactly. */
export function mlflowExperimentName(pipelineId: string): string {
  return `autorag-pipeline-${pipelineId}`;
}
