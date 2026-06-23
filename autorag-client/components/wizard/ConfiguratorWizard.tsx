"use client";

import { useCallback, useEffect, useReducer, useState } from "react";

import { Step1_Upload } from "@/components/wizard/Step1_Upload";
import { Step2_Chunking } from "@/components/wizard/Step2_Chunking";
import { Step3_Retrieval } from "@/components/wizard/Step3_Retrieval";
import { Step4_Generation } from "@/components/wizard/Step4_Generation";
import { Step5_Evaluation } from "@/components/wizard/Step5_Evaluation";
import { Step6_Deploy } from "@/components/wizard/Step6_Deploy";
import { WizardShell } from "@/components/wizard/WizardShell";
import { apiClient } from "@/services/api-client";
import {
  canAdvance,
  initialWizardState,
  LAST_STEP,
  stepPayload,
  wizardReducer,
} from "@/lib/wizard";

/**
 * Client root for the /configurator wizard (E-5). Owns the reducer + all async
 * calls; pure transitions live in lib/wizard.ts. `project_id` is resolved from the
 * first project (no selector — auth/project switching is E-9; Dev Notes Open Q #1).
 */
export function ConfiguratorWizard() {
  const [state, dispatch] = useReducer(wizardReducer, undefined, initialWizardState);
  const [projectId, setProjectId] = useState<string | null>(null);

  // Resolve the working project once on mount (interim: first project).
  useEffect(() => {
    let active = true;
    apiClient
      .listProjects("active")
      .then((projects) => {
        if (active) setProjectId(projects[0]?.id ?? null);
      })
      .catch(() => {
        if (active) setProjectId(null);
      });
    return () => {
      active = false;
    };
  }, []);

  // Step 1: multipart upload → /ingest, then record the result in wizard state.
  const handleUpload = useCallback(
    async (file: File) => {
      if (!projectId) {
        dispatch({ type: "UPLOAD_ERROR", error: "No active project found. Create one first." });
        return;
      }
      dispatch({ type: "UPLOAD_START", fileName: file.name });
      try {
        const result = await apiClient.ingestDocument(file, projectId, state.chunkStrategy);
        dispatch({ type: "UPLOAD_SUCCESS", result });
      } catch (err) {
        dispatch({ type: "UPLOAD_ERROR", error: err instanceof Error ? err.message : "Upload failed" });
      }
    },
    [projectId, state.chunkStrategy],
  );

  // Next / Finish: persist the current step via /configurator and advance.
  const handleNext = useCallback(async () => {
    if (!canAdvance(state)) return;
    if (!projectId) {
      dispatch({ type: "SUBMIT_ERROR", error: "No active project found. Create one first." });
      return;
    }
    dispatch({ type: "SUBMIT_START" });
    try {
      const res = await apiClient.submitConfiguratorStep({
        step: state.currentStep,
        project_id: projectId,
        data: stepPayload(state),
      });
      dispatch({
        type: "SUBMIT_SUCCESS",
        pipelineId: res.pipeline_id,
        nextStep: res.next_step,
        yamlPreview: res.yaml_preview,
      });
    } catch (err) {
      dispatch({ type: "SUBMIT_ERROR", error: err instanceof Error ? err.message : "Step failed" });
    }
  }, [state, projectId]);

  const handleBack = useCallback(() => {
    dispatch({ type: "GO_TO_STEP", step: state.currentStep - 1 });
  }, [state.currentStep]);

  return (
    <div className="space-y-6">
      <header>
        <h1 className="text-2xl font-bold text-slate-50">Configurator</h1>
        <p className="mt-1 text-sm text-slate-400">
          Build a deployment-ready RAG pipeline in six guided steps.
        </p>
      </header>

      <WizardShell
        currentStep={state.currentStep}
        canAdvance={canAdvance(state)}
        submitting={state.submitting}
        error={state.error}
        onBack={handleBack}
        onNext={() => void handleNext()}
      >
        {state.currentStep === 1 && (
          <Step1_Upload upload={state.upload} onUpload={(f) => void handleUpload(f)} />
        )}
        {state.currentStep === 2 && (
          <Step2_Chunking
            value={state.chunkStrategy}
            onChange={(value) => dispatch({ type: "SET_CHUNK_STRATEGY", value })}
          />
        )}
        {state.currentStep === 3 && (
          <Step3_Retrieval
            value={state.retrieval}
            onChange={(patch) => dispatch({ type: "SET_RETRIEVAL", patch })}
          />
        )}
        {state.currentStep === 4 && (
          <Step4_Generation
            value={state.generation}
            onChange={(patch) => dispatch({ type: "SET_GENERATION", patch })}
          />
        )}
        {state.currentStep === 5 && (
          <Step5_Evaluation
            value={state.evaluation}
            onGateChange={(value) => dispatch({ type: "SET_GATE", value })}
            onWeightChange={(key, value) => dispatch({ type: "SET_WEIGHT", key, value })}
          />
        )}
        {state.currentStep === LAST_STEP && <Step6_Deploy state={state} />}
      </WizardShell>
    </div>
  );
}
