/**
 * Shows real-time status of each agent node in the 9-agent LangGraph loop.
 * TODO (Team 9): implement — polls /api/v1/jobs/{job_id} for streaming updates
 */

"use client";

// Agents: Ingestion | Query Rewriter | Builder | Compressor | Evaluator
//         Observer | Diagnoser | Improver | Deployer
// States: idle | running | complete | error
// Display: step indicator with icon per agent; highlight active node

interface AgentStatusProps {
  jobId: string;
}

export function AgentStatus({ jobId }: AgentStatusProps): JSX.Element {
  throw new Error("Not implemented");
}
