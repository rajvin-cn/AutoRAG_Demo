import { PipelineJourneyStepper } from "@/components/shared/PipelineJourneyStepper";

interface ImprovementJourneyProps {
  currentVersion: number;
  /** True once a real evaluation run + score exist for the current version. */
  hasEvaluation: boolean;
  /** True once at least one failure code (real or inferred) was found. */
  hasFindings: boolean;
  /** True once Improver proposes at least one config change. */
  hasSuggestions: boolean;
  /** True once a real backend-scored candidate (POST /api/v1/improve) exists. */
  hasGeneratedVariant: boolean;
}

/**
 * Improvement Journey stepper (EPIC-04 Improver redesign, 02-Aug-2026) --
 * mirrors the Evaluation -> Diagnoser -> Improver -> Generate -> Evaluate ->
 * Compare flow the user's review asked for. Step completion is derived from
 * real state already on the page (score, derived config, improvement) --
 * never a fabricated "in progress" status for steps this page can't observe.
 *
 * Thin wrapper around the shared PipelineJourneyStepper (EPIC-09, generalized
 * the same day so Evolution History/Approve & Deploy/Experiments -- which
 * independently asked for the same stepper -- reuse one component instead of
 * four near-duplicates.
 */
export function ImprovementJourney({
  currentVersion,
  hasEvaluation,
  hasFindings,
  hasSuggestions,
  hasGeneratedVariant,
}: ImprovementJourneyProps) {
  return (
    <PipelineJourneyStepper
      steps={[
        { label: `Pipeline v${currentVersion}`, done: true },
        { label: "Diagnoser Findings", done: hasEvaluation && hasFindings },
        { label: "Improver Suggestions", done: hasSuggestions, current: true },
        { label: `Generate v${currentVersion + 1}`, done: hasGeneratedVariant },
        { label: "Run Evaluation", done: false },
        { label: `Compare v${currentVersion} vs v${currentVersion + 1}`, done: false },
      ]}
    />
  );
}
