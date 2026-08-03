/**
 * Deployment Validation Report (PDF Phase 3, part 3) -- renders directly from
 * the same data DeploymentCenter.tsx already displays: the candidate's
 * ScoreResult, the real deployment-gate decision, the current production
 * deployment (if any), and deployment history. Never fabricates a metric --
 * "Not collected" for anything null on the underlying ScoreResult/Deployment.
 *
 * Enterprise redesign pass (03-Aug-2026, per user-supplied design review --
 * .claude/docs/roadmap/VERSION_5_ROADMAP.md §26.2): the original report
 * scored 8.8/10 but jumped straight into the score with no pipeline
 * identity, no visible score-formula breakdown, no deployment-policy
 * reminder, no actionable recommendations, and a bare "no production
 * deployment" cell. Every addition below reuses real, already-persisted
 * fields (Pipeline, ScoreProvenance, PipelineVersionSummary.config_snapshot,
 * RECOMMENDATIONS) -- nothing here is fabricated or estimated.
 */

import { Document, Page, StyleSheet, Text, View } from "@react-pdf/renderer";

import type { Deployment, PipelineVersionSummary, PipelineWithRun, ScoreResult } from "@/types";
import {
  DEPLOY_GATE,
  FAITHFULNESS_HARD_BLOCK,
  HITL_LOWER,
  formatScorePercent,
  inferPrimaryFailureCode,
  isHardBlock,
  scoreBand,
} from "@/lib/score";
import { parseRagasBreakdown } from "@/lib/observer";
import { CONFIG_FIELDS, extractConfigView, formatConfigValue } from "@/lib/pipeline-history";
import { RECOMMENDATIONS } from "@/components/diagnoser/RecommendationList";

import { UnifiedScoreGaugeSvg } from "@/lib/pdf/charts";
import { AiInsight, KeyValueRow, PageFooter, PageHeader, Section } from "@/lib/pdf/layout";
import { bandColors, PDF_COLORS, PDF_TYPE } from "@/lib/pdf/theme";

const REPORT_VERSION = "v1.1";

const styles = StyleSheet.create({
  page: { paddingTop: 56, paddingBottom: 48, paddingHorizontal: 40, fontFamily: "Helvetica" },
  coverPage: { paddingTop: 0, paddingBottom: 0, paddingHorizontal: 0, fontFamily: "Helvetica" },
  coverBar: { height: 10, backgroundColor: PDF_COLORS.brandOrange },
  coverBody: { flex: 1, paddingHorizontal: 56, paddingTop: 120, paddingBottom: 56 },
  coverEyebrow: { fontSize: 11, fontWeight: 700, color: PDF_COLORS.accent, letterSpacing: 2, textTransform: "uppercase", marginBottom: 14 },
  coverTitle: { fontSize: PDF_TYPE.title, fontWeight: 700, color: PDF_COLORS.ink, marginBottom: 10 },
  coverSubtitle: { fontSize: 13, color: PDF_COLORS.body, marginBottom: 40 },
  coverBrand: { position: "absolute", bottom: 56, left: 56, fontSize: 10, fontWeight: 700, color: PDF_COLORS.brandOrange },
  coverClassification: { position: "absolute", bottom: 56, right: 56, fontSize: 8, color: PDF_COLORS.muted },

  verdictRow: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", padding: 14, borderRadius: 3 },
  verdictLabel: { fontSize: 9, textTransform: "uppercase", letterSpacing: 0.5, color: PDF_COLORS.muted, marginBottom: 2 },
  verdictValue: { fontSize: 16, fontWeight: 700 },
  verdictScore: { fontSize: 26, fontWeight: 700 },

  table: { borderWidth: 1, borderColor: PDF_COLORS.border, borderRadius: 3 },
  tr: { flexDirection: "row", borderBottomWidth: 1, borderBottomColor: PDF_COLORS.border },
  trLast: { flexDirection: "row" },
  th: { flex: 1, padding: 6, fontSize: 8, fontWeight: 700, color: PDF_COLORS.muted, textTransform: "uppercase", backgroundColor: PDF_COLORS.surface },
  td: { flex: 1, padding: 6, fontSize: PDF_TYPE.body, color: PDF_COLORS.body },
  tdMono: { flex: 1, padding: 6, fontSize: PDF_TYPE.body, color: PDF_COLORS.body, fontFamily: "Courier" },
  tdStrong: { flex: 1, padding: 6, fontSize: PDF_TYPE.body, color: PDF_COLORS.ink, fontWeight: 700 },
  kvBlock: { borderWidth: 1, borderColor: PDF_COLORS.border, borderRadius: 3, padding: 10, marginBottom: 10 },
  kvGrid: { flexDirection: "row", flexWrap: "wrap" },
  kvGridItem: { width: "50%", paddingRight: 8 },

  policyRow: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", padding: 6, borderRadius: 2 },
  policyBand: { fontSize: PDF_TYPE.body, fontWeight: 700 },
  policyRange: { fontSize: PDF_TYPE.caption, color: PDF_COLORS.muted },

  appendixLabel: { fontSize: 9, fontWeight: 700, color: PDF_COLORS.ink, marginBottom: 4, marginTop: 6 },
  appendixMono: { fontFamily: "Courier", fontSize: 8, color: PDF_COLORS.body, backgroundColor: PDF_COLORS.surface, padding: 10, borderRadius: 3, lineHeight: 1.4 },
});

function formatDate(d: Date): string {
  return d.toLocaleString("en-US", { dateStyle: "medium", timeStyle: "short" });
}

function formatRunDate(iso: string | null): string {
  if (!iso) return "Not collected";
  return formatDate(new Date(iso));
}

interface ValidationReportDocumentProps {
  pipeline: PipelineWithRun;
  score: ScoreResult;
  currentProductionDeployment: Deployment | null;
  history: Deployment[];
  /** The pipeline version matching pipeline.current_version, if loaded --
   * powers the Configuration Snapshot section. Renders "—" for any absent
   * field rather than skipping the section, so the report never silently
   * hides that a snapshot exists but a field wasn't recorded. */
  versionConfig: PipelineVersionSummary | null;
}

export function ValidationReportDocument({
  pipeline,
  score,
  currentProductionDeployment,
  history,
  versionConfig,
}: ValidationReportDocumentProps) {
  const pipelineName = pipeline.name;
  const generatedAt = formatDate(new Date());
  const unified = score.unified_score;
  const band = unified !== null ? scoreBand(unified) : null;
  const bandC = band ? bandColors(band) : bandColors("retry");
  const faithfulnessBlocked = isHardBlock(score.faithfulness);
  const eligible = band === "deploy" && score.adversarial_passed && !faithfulnessBlocked;
  const hitl = band === "hitl" && score.adversarial_passed && !faithfulnessBlocked;
  const verdictLabel = unified === null ? "Not Evaluated" : eligible ? "Deploy Eligible" : hitl ? "HITL Approval Required" : "Hard Block";
  const statusBadge = unified === null ? "—" : eligible ? "PASS" : hitl ? "REVIEW" : "BLOCK";

  const ragas = parseRagasBreakdown(score.ragas_metrics);
  const provenance = score.score_provenance;

  // Score breakdown -- real, signed contributions per CLAUDE.md §9's frozen
  // formula (0.25R + 0.35Q + 0.25F - 0.10L - 0.05C), computed from the
  // persisted ScoreProvenance rather than re-deriving/estimating anything.
  const breakdown = provenance
    ? [
        { label: "Retrieval (Recall)", input: provenance.recall_input, weight: provenance.weights.recall, sign: 1 },
        { label: "Quality", input: provenance.quality_input, weight: provenance.weights.quality, sign: 1 },
        { label: "Faithfulness", input: provenance.faithfulness_input, weight: provenance.weights.faithfulness, sign: 1 },
        { label: "Latency Penalty", input: provenance.latency_penalty, weight: provenance.weights.latency, sign: -1 },
        { label: "Cost Penalty", input: provenance.cost_penalty, weight: provenance.weights.cost, sign: -1 },
      ].map((row) => ({ ...row, contribution: row.sign * row.input * row.weight }))
    : [];
  const breakdownTotal = breakdown.reduce((sum, row) => sum + row.contribution, 0);

  const inferredCode = inferPrimaryFailureCode(score);
  const recommendations = inferredCode ? [RECOMMENDATIONS[inferredCode], "Re-run evaluation once retrieval/generation changes are applied."] : [];

  const configView = versionConfig ? extractConfigView(versionConfig) : null;
  const chunksUsed = score.retrieved_context_preview?.length ?? null;

  const policyBands: { label: string; range: string; active: boolean; color: string }[] = [
    { label: "Auto Deploy", range: `>= ${Math.round(DEPLOY_GATE * 100)}%`, active: band === "deploy" && !faithfulnessBlocked && score.adversarial_passed, color: PDF_COLORS.deploy },
    { label: "Human Review (HITL)", range: `${Math.round(HITL_LOWER * 100)}% – ${Math.round(DEPLOY_GATE * 100) - 1}%`, active: !!hitl, color: PDF_COLORS.hitl },
    { label: "Block", range: `< ${Math.round(HITL_LOWER * 100)}%`, active: !eligible && !hitl, color: PDF_COLORS.retry },
  ];

  return (
    <Document
      title={`Deployment Validation Report - ${pipelineName} - Run ${score.run_id}`}
      author="AutoRAG Architect"
      subject="AutoRAG Deployment Validation Report"
      keywords={`autorag, deployment, validation, ${pipelineName}`}
      creator="AutoRAG Architect"
    >
      <Page size="A4" style={styles.coverPage} bookmark={{ title: "Cover" }}>
        <View style={styles.coverBar} />
        <View style={styles.coverBody}>
          <Text style={styles.coverEyebrow}>Deployment Validation Report</Text>
          <Text style={styles.coverTitle}>{pipelineName}</Text>
          <Text style={styles.coverSubtitle}>
            Candidate Run {score.run_id.slice(0, 8)} · Version {pipeline.current_version} · {statusBadge}
          </Text>
        </View>
        <Text style={styles.coverBrand}>AutoRAG Architect</Text>
        <Text style={styles.coverClassification}>Internal Use Only</Text>
      </Page>

      <Page size="A4" style={styles.page} bookmark={{ title: "Deployment Decision" }}>
        <PageHeader pipelineName={pipelineName} generatedAt={generatedAt} />

        <Section eyebrow="Executive Summary" title="Deployment Decision">
          <View style={[styles.verdictRow, { backgroundColor: bandC.bg }]}>
            <View>
              <Text style={styles.verdictLabel}>Recommendation · {statusBadge}</Text>
              <Text style={[styles.verdictValue, { color: bandC.fg }]}>{verdictLabel}</Text>
            </View>
            {unified !== null && <Text style={[styles.verdictScore, { color: bandC.fg }]}>{unified.toFixed(3)}</Text>}
          </View>
          {!eligible && unified !== null && (
            <View style={{ marginTop: 8 }}>
              <AiInsight
                tone={hitl ? "warning" : "critical"}
                lines={[
                  faithfulnessBlocked
                    ? `Blocked: Faithfulness (${formatScorePercent(score.faithfulness)}) is below the non-bypassable safety floor.`
                    : !score.adversarial_passed
                      ? "Blocked: this candidate failed the adversarial safety benchmark."
                      : hitl
                        ? "Score falls in the HITL band -- human approval is required before promoting to production."
                        : "Score is below the retry threshold -- resolve via Diagnoser + Improver before redeploying.",
                ]}
              />
            </View>
          )}
        </Section>

        <Section title="Pipeline">
          <View style={styles.kvBlock}>
            <View style={styles.kvGrid}>
              <View style={styles.kvGridItem}><KeyValueRow label="Pipeline Name" value={pipelineName} /></View>
              <View style={styles.kvGridItem}><KeyValueRow label="Candidate Version" value={String(pipeline.current_version)} /></View>
              <View style={styles.kvGridItem}><KeyValueRow label="Status" value={pipeline.status} /></View>
              <View style={styles.kvGridItem}><KeyValueRow label="Chunk Strategy" value={pipeline.chunk_strategy ?? "—"} /></View>
              <View style={styles.kvGridItem}><KeyValueRow label="Embedding Model" value={pipeline.embedding_model} /></View>
              <View style={styles.kvGridItem}><KeyValueRow label="Generator (LLM) Provider" value={score.llm_provider_used ?? "Not collected"} /></View>
              <View style={styles.kvGridItem}><KeyValueRow label="Run ID" value={score.run_id.slice(0, 8)} /></View>
              <View style={styles.kvGridItem}><KeyValueRow label="Created" value={formatRunDate(pipeline.created_at)} /></View>
            </View>
          </View>
        </Section>

        <Section title="Unified Score">
          <View style={{ alignItems: "center" }}>
            <UnifiedScoreGaugeSvg score={unified ?? 0} />
          </View>
        </Section>

        {provenance && (
          <Section title="Score Breakdown">
            <View style={styles.table}>
              <View style={styles.tr}>
                <Text style={styles.th}>Component</Text>
                <Text style={styles.th}>Weight</Text>
                <Text style={styles.th}>Score</Text>
                <Text style={styles.th}>Contribution</Text>
              </View>
              {breakdown.map((row, i) => (
                <View style={i === breakdown.length - 1 ? styles.tr : styles.tr} key={row.label}>
                  <Text style={styles.td}>{row.label}</Text>
                  <Text style={styles.tdMono}>{Math.round(row.weight * 100)}%</Text>
                  <Text style={styles.tdMono}>{row.input.toFixed(3)}</Text>
                  <Text style={styles.tdMono}>{row.contribution >= 0 ? "+" : ""}{row.contribution.toFixed(3)}</Text>
                </View>
              ))}
              <View style={styles.trLast}>
                <Text style={styles.tdStrong}>Unified Score</Text>
                <Text style={styles.tdStrong}> </Text>
                <Text style={styles.tdStrong}> </Text>
                <Text style={styles.tdStrong}>{breakdownTotal.toFixed(3)}</Text>
              </View>
            </View>
            <Text style={[styles.appendixLabel, { fontWeight: 400, color: PDF_COLORS.muted, fontSize: 8 }]}>
              Formula {provenance.formula_version} · {provenance.evaluation_mode} mode ·
              {" "}Score = 0.25×Recall + 0.35×Quality + 0.25×Faithfulness − 0.10×Latency − 0.05×Cost
            </Text>
          </Section>
        )}

        <Section title="Deployment Policy">
          <View style={styles.table}>
            {policyBands.map((p, i) => (
              <View
                key={p.label}
                style={[i === policyBands.length - 1 ? styles.trLast : styles.tr, p.active ? { backgroundColor: PDF_COLORS.surface } : {}]}
              >
                <View style={{ flex: 2, padding: 6, flexDirection: "row", alignItems: "center", gap: 6 }}>
                  <View style={{ width: 6, height: 6, borderRadius: 3, backgroundColor: p.color }} />
                  <Text style={[styles.policyBand, { color: p.active ? p.color : PDF_COLORS.body }]}>{p.label}</Text>
                  {p.active && <Text style={{ fontSize: 7, color: p.color, fontWeight: 700 }}>(THIS RUN)</Text>}
                </View>
                <Text style={[styles.policyRange, { flex: 1, padding: 6, textAlign: "right" }]}>{p.range}</Text>
              </View>
            ))}
          </View>
          <Text style={{ fontSize: 8, color: PDF_COLORS.muted, marginTop: 4 }}>
            Faithfulness below {Math.round(FAITHFULNESS_HARD_BLOCK * 100)}% or a failed adversarial benchmark is a
            non-bypassable Block regardless of Unified Score.
          </Text>
        </Section>

        <Section title="Quality Gate Summary">
          <View style={styles.table}>
            <View style={styles.tr}>
              <Text style={styles.th}>Metric</Text>
              <Text style={styles.th}>Value</Text>
            </View>
            <View style={styles.tr}>
              <Text style={styles.td}>Faithfulness</Text>
              <Text style={styles.td}>{formatScorePercent(score.faithfulness)}</Text>
            </View>
            <View style={styles.tr}>
              <Text style={styles.td}>Context Precision</Text>
              <Text style={styles.td}>{formatScorePercent(ragas.context_precision)}</Text>
            </View>
            <View style={styles.tr}>
              <Text style={styles.td}>Context Recall</Text>
              <Text style={styles.td}>{formatScorePercent(ragas.context_recall)}</Text>
            </View>
            <View style={styles.tr}>
              <Text style={styles.td}>Answer Relevancy</Text>
              <Text style={styles.td}>{formatScorePercent(ragas.answer_relevancy)}</Text>
            </View>
            <View style={styles.trLast}>
              <Text style={styles.td}>Adversarial Safety</Text>
              <Text style={styles.td}>{score.adversarial_passed ? "Passed" : "Failed"}</Text>
            </View>
          </View>
        </Section>

        {recommendations.length > 0 && (
          <Section title="Recommended Actions">
            <AiInsight tone="warning" lines={recommendations} />
          </Section>
        )}

        <PageFooter reportVersion={REPORT_VERSION} />
      </Page>

      <Page size="A4" style={styles.page} bookmark={{ title: "Comparison & Evidence" }}>
        <PageHeader pipelineName={pipelineName} generatedAt={generatedAt} />

        <Section title="Current Production vs Candidate">
          {currentProductionDeployment?.unified_score_at_deploy !== null &&
          currentProductionDeployment?.unified_score_at_deploy !== undefined ? (
            <View style={styles.table}>
              <View style={styles.tr}>
                <Text style={styles.th}>Metric</Text>
                <Text style={styles.th}>Current Production</Text>
                <Text style={styles.th}>Candidate</Text>
              </View>
              <View style={styles.trLast}>
                <Text style={styles.td}>Unified Score</Text>
                <Text style={styles.td}>{formatScorePercent(currentProductionDeployment.unified_score_at_deploy)}</Text>
                <Text style={styles.td}>{formatScorePercent(unified)}</Text>
              </View>
            </View>
          ) : (
            <AiInsight
              tone="neutral"
              lines={[
                "First Candidate Evaluation -- no production baseline exists yet for this pipeline.",
                "This run establishes the initial benchmark. The next successful deployment becomes the baseline for future comparisons.",
              ]}
            />
          )}
        </Section>

        <Section title="Deployment History">
          {history.length === 0 ? (
            <Text style={{ fontSize: PDF_TYPE.body, color: PDF_COLORS.muted }}>
              No deployment has been completed for this pipeline yet.
            </Text>
          ) : (
            <View style={styles.table}>
              <View style={styles.tr}>
                <Text style={styles.th}>Status</Text>
                <Text style={styles.th}>Score at Deploy</Text>
                <Text style={styles.th}>Deployed At</Text>
                <Text style={styles.th}>Rollback Reason</Text>
              </View>
              {history.slice(0, 10).map((d, i) => (
                <View style={i === Math.min(history.length, 10) - 1 ? styles.trLast : styles.tr} key={d.id}>
                  <Text style={styles.td}>{d.status}</Text>
                  <Text style={styles.td}>{d.unified_score_at_deploy !== null ? formatScorePercent(d.unified_score_at_deploy) : "Not collected"}</Text>
                  <Text style={styles.td}>{d.deployed_at ? new Date(d.deployed_at).toLocaleString() : "—"}</Text>
                  <Text style={styles.td}>{d.rollback_reason ?? "—"}</Text>
                </View>
              ))}
            </View>
          )}
        </Section>

        <Section title="Evidence Summary">
          <View style={styles.kvBlock}>
            <View style={styles.kvGrid}>
              <View style={styles.kvGridItem}><KeyValueRow label="Evaluation Mode" value={provenance?.evaluation_mode ?? "Not collected"} /></View>
              <View style={styles.kvGridItem}><KeyValueRow label="Chunks Retrieved" value={chunksUsed !== null ? String(chunksUsed) : "Not collected"} /></View>
              <View style={styles.kvGridItem}><KeyValueRow label="Latency (p95)" value={score.latency_p95_ms !== null ? `${score.latency_p95_ms}ms` : "Not collected"} /></View>
              <View style={styles.kvGridItem}><KeyValueRow label="Cost per Query" value={score.cost_per_query_usd !== null ? `$${score.cost_per_query_usd.toFixed(5)}` : "Not collected"} /></View>
              <View style={styles.kvGridItem}><KeyValueRow label="Total Tokens" value={score.total_tokens !== null ? String(score.total_tokens) : "Not collected"} /></View>
              <View style={styles.kvGridItem}><KeyValueRow label="Adversarial Safety" value={score.adversarial_passed ? "Passed" : "Failed"} /></View>
            </View>
          </View>
        </Section>

        {configView && (
          <Section title="Pipeline Configuration Snapshot">
            <View style={styles.table}>
              <View style={styles.tr}>
                <Text style={styles.th}>Setting</Text>
                <Text style={styles.th}>Value</Text>
              </View>
              {CONFIG_FIELDS.map((f, i) => (
                <View style={i === CONFIG_FIELDS.length - 1 ? styles.trLast : styles.tr} key={f.key}>
                  <Text style={styles.td}>{f.label}</Text>
                  <Text style={styles.tdMono}>{formatConfigValue(f.key, configView[f.key])}</Text>
                </View>
              ))}
            </View>
          </Section>
        )}

        <PageFooter reportVersion={REPORT_VERSION} />
      </Page>

      <Page size="A4" style={styles.page}>
        <PageHeader pipelineName={pipelineName} generatedAt={generatedAt} />
        <Section eyebrow="Appendix" title="Raw Validation Data" wrap>
          <View style={styles.kvBlock}>
            {/* Full run_id is a 36-char UUID -- given its own full-width row,
                not the 50% grid, which collided with the adjacent column
                (caught during visual verification via pdftoppm). */}
            <KeyValueRow label="Run ID" value={score.run_id} />
            <View style={styles.kvGrid}>
              <View style={styles.kvGridItem}><KeyValueRow label="Status" value={score.status} /></View>
              <View style={styles.kvGridItem}><KeyValueRow label="Evaluation Mode" value={provenance?.evaluation_mode ?? "Not collected"} /></View>
              <View style={styles.kvGridItem}><KeyValueRow label="Latency (p95)" value={score.latency_p95_ms !== null ? `${score.latency_p95_ms}ms` : "Not collected"} /></View>
              <View style={styles.kvGridItem}><KeyValueRow label="Cost per Query" value={score.cost_per_query_usd !== null ? `$${score.cost_per_query_usd.toFixed(5)}` : "Not collected"} /></View>
              <View style={styles.kvGridItem}><KeyValueRow label="Pipeline" value={pipeline.name} /></View>
            </View>
          </View>
          <Text style={styles.appendixLabel}>Raw Score JSON</Text>
          <Text style={styles.appendixMono}>
            {JSON.stringify(
              {
                run_id: score.run_id,
                unified_score: score.unified_score,
                faithfulness: score.faithfulness,
                adversarial_passed: score.adversarial_passed,
                ragas_metrics: score.ragas_metrics,
                score_provenance: score.score_provenance,
                current_production_deployment: currentProductionDeployment,
              },
              null,
              2,
            )}
          </Text>
        </Section>
        <PageFooter reportVersion={REPORT_VERSION} />
      </Page>
    </Document>
  );
}
