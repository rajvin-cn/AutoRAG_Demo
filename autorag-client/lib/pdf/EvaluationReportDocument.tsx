/**
 * Enterprise Evaluation Report (PDF) -- primary template of the PDF Export
 * epic (.claude/docs/roadmap/VERSION_5_ROADMAP.md §26.1, pulled into v4.0
 * MVP 02-Aug-2026). Renders directly from a real ScoreResult -- the same
 * object EvaluationDashboard.tsx already displays -- so the report can never
 * drift from what the screen shows. No LLM call, no fabricated data: every
 * field either reads straight off ScoreResult or is derived with the same
 * pure functions (lib/score.ts) the on-screen components already use.
 *
 * Phase 2 (02-Aug-2026): added a Contents page (internal <Link> jumps, no
 * fabricated page numbers -- those come free from the PDF outline instead),
 * real PDF bookmarks per page (the installed @react-pdf/renderer's bundled
 * types only expose `bookmark` on <Page>, not <View> -- one bookmark per
 * physical page, not per section), per-section AI Insight callouts (same
 * rule-based derivation as the on-screen AIInsightsCard, never an LLM call),
 * a RAGAS radar chart alongside the bar chart, a Pipeline Execution Trace
 * section from ScoreResult.node_trace (real per-LangGraph-node latency --
 * distinct from Retrieval Explorer's separate rewrite/embedding/hybrid/rerank
 * stage breakdown, which isn't recorded against evaluation runs), an expanded
 * appendix (score provenance, full retrieved-context chunks, raw node trace),
 * and a Content Integrity Hash (real SHA-256 of the appendix payload --
 * explicitly not a cryptographic signature, see lib/pdf/integrity.ts).
 * Comparison/Benchmark/Validation report templates are a later phase.
 */

import { Document, Link, Page, StyleSheet, Text, View } from "@react-pdf/renderer";

import {
  buildConclusion,
  deriveInsights,
  deriveRecommendations,
  FAILURE_SEVERITY,
  formatScorePercent,
  inferPrimaryFailureCode,
  isHardBlock,
  scoreBand,
} from "@/lib/score";
import { FAILURE_CODE_INFO, isFailureCode } from "@/types";
import type { NodeTraceEntry, ScoreResult } from "@/types";
import { extractRAGASMetrics } from "@/components/evaluation/RAGASMetrics";
import { RECOMMENDATIONS } from "@/components/diagnoser/RecommendationList";

import { LatencyBreakdownChart, MetricBarChart, RagasRadarChart, UnifiedScoreGaugeSvg } from "@/lib/pdf/charts";
import { AiInsight, Callout, KeyValueRow, PageFooter, PageHeader, Section } from "@/lib/pdf/layout";
import { buildAppendixPayload } from "@/lib/pdf/integrity";
import { bandColors, PDF_COLORS, PDF_TYPE } from "@/lib/pdf/theme";

const REPORT_VERSION = "v1.1";

const styles = StyleSheet.create({
  page: { paddingTop: 56, paddingBottom: 48, paddingHorizontal: 40, fontFamily: "Helvetica" },
  coverPage: {
    paddingTop: 0,
    paddingBottom: 0,
    paddingHorizontal: 0,
    fontFamily: "Helvetica",
  },
  coverBar: { height: 10, backgroundColor: PDF_COLORS.brandOrange },
  coverBody: { flex: 1, paddingHorizontal: 56, paddingTop: 120, paddingBottom: 56 },
  coverEyebrow: { fontSize: 11, fontWeight: 700, color: PDF_COLORS.accent, letterSpacing: 2, textTransform: "uppercase", marginBottom: 14 },
  coverTitle: { fontSize: PDF_TYPE.title, fontWeight: 700, color: PDF_COLORS.ink, marginBottom: 10 },
  coverSubtitle: { fontSize: 13, color: PDF_COLORS.body, marginBottom: 40 },
  coverMetaRow: { flexDirection: "row", justifyContent: "space-between", borderTopWidth: 1, borderTopColor: PDF_COLORS.border, paddingTop: 14, marginTop: 14 },
  coverMetaLabel: { fontSize: 8, color: PDF_COLORS.muted, textTransform: "uppercase", letterSpacing: 0.5, marginBottom: 2 },
  coverMetaValue: { fontSize: 10.5, fontWeight: 700, color: PDF_COLORS.ink },
  coverBrand: { position: "absolute", bottom: 56, left: 56, fontSize: 10, fontWeight: 700, color: PDF_COLORS.brandOrange },
  coverClassification: { position: "absolute", bottom: 56, right: 56, fontSize: 8, color: PDF_COLORS.muted },

  tocRow: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", paddingVertical: 8, borderBottomWidth: 1, borderBottomColor: PDF_COLORS.border },
  tocNumber: { width: 24, fontSize: PDF_TYPE.body, fontWeight: 700, color: PDF_COLORS.accent },
  tocLabel: { flex: 1, fontSize: PDF_TYPE.body, color: PDF_COLORS.ink },
  tocHint: { fontSize: PDF_TYPE.caption, color: PDF_COLORS.muted },

  verdictRow: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", padding: 14, borderRadius: 3 },
  verdictLabel: { fontSize: 9, textTransform: "uppercase", letterSpacing: 0.5, color: PDF_COLORS.muted, marginBottom: 2 },
  verdictValue: { fontSize: 16, fontWeight: 700 },
  verdictScore: { fontSize: 26, fontWeight: 700 },

  grid2: { flexDirection: "row", gap: 16 },
  col: { flex: 1 },
  kvBlock: { borderWidth: 1, borderColor: PDF_COLORS.border, borderRadius: 3, padding: 10, marginBottom: 10 },

  answerBox: { borderWidth: 1, borderColor: PDF_COLORS.border, backgroundColor: PDF_COLORS.surface, borderRadius: 3, padding: 10, marginTop: 6 },
  answerLabel: { fontSize: 8, fontWeight: 700, color: PDF_COLORS.muted, textTransform: "uppercase", marginBottom: 3 },
  answerText: { fontSize: PDF_TYPE.body, color: PDF_COLORS.ink, lineHeight: 1.5 },

  table: { borderWidth: 1, borderColor: PDF_COLORS.border, borderRadius: 3 },
  tr: { flexDirection: "row", borderBottomWidth: 1, borderBottomColor: PDF_COLORS.border },
  trLast: { flexDirection: "row" },
  th: { flex: 1, padding: 6, fontSize: 8, fontWeight: 700, color: PDF_COLORS.muted, textTransform: "uppercase", backgroundColor: PDF_COLORS.surface },
  td: { flex: 1, padding: 6, fontSize: PDF_TYPE.body, color: PDF_COLORS.body },

  appendixMono: { fontFamily: "Courier", fontSize: 8, color: PDF_COLORS.body, backgroundColor: PDF_COLORS.surface, padding: 10, borderRadius: 3, lineHeight: 1.4 },
  appendixLabel: { fontSize: 8, fontWeight: 700, color: PDF_COLORS.muted, textTransform: "uppercase", marginBottom: 3, marginTop: 10 },

  body: { fontSize: PDF_TYPE.body, color: PDF_COLORS.body, lineHeight: 1.5 },
  caption: { fontSize: PDF_TYPE.caption, color: PDF_COLORS.muted },
});

function formatDate(d: Date): string {
  return d.toLocaleString("en-US", { dateStyle: "medium", timeStyle: "short" });
}

function nodeLabel(node: string): string {
  return node
    .split("_")
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(" ");
}

interface TocEntry {
  id: string;
  label: string;
}

interface EvaluationReportDocumentProps {
  score: ScoreResult;
  question: string | null;
  pipelineName: string;
  /** Real SHA-256 of buildAppendixPayload(score) -- computed by the caller
   * (ExportReportButton, via Web Crypto) before this synchronous render.
   * Never a claimed cryptographic signature -- see lib/pdf/integrity.ts. */
  integrityHash: string;
}

export function EvaluationReportDocument({ score, question, pipelineName, integrityHash }: EvaluationReportDocumentProps) {
  const generatedAt = formatDate(new Date());
  const unified = score.unified_score;
  const band = unified !== null ? scoreBand(unified) : null;
  const bandC = band ? bandColors(band) : bandColors("retry");
  const faithfulnessBlocked = isHardBlock(score.faithfulness);
  const eligible = band === "deploy" && score.adversarial_passed && !faithfulnessBlocked;
  const hitl = band === "hitl" && score.adversarial_passed && !faithfulnessBlocked;
  const verdictLabel = unified === null ? "Not Evaluated" : eligible ? "Deploy Eligible" : hitl ? "HITL Approval Required" : "Hard Block";

  const ragas = score.faithfulness !== null ? extractRAGASMetrics(score.faithfulness, score.ragas_metrics) : null;
  const ragasBars = ragas
    ? [
        { label: "Faithfulness", value: ragas.faithfulness, target: 0.8, hardBlockBelow: 0.7 },
        { label: "Answer Relevance", value: ragas.answer_relevance, target: 0.8 },
        { label: "Context Recall", value: ragas.context_recall, target: 0.85 },
        { label: "Context Precision", value: ragas.context_precision, target: 0.8 },
        { label: "Answer Correctness", value: ragas.answer_correctness, target: 0.8 },
        { label: "Citation Accuracy", value: ragas.citation_accuracy, target: 0.8 },
      ]
    : [];

  const ragasInsights = ragas
    ? deriveInsights({
        faithfulness: ragas.faithfulness,
        context_recall: ragas.context_recall,
        answer_relevancy: ragas.answer_relevance,
        context_precision: ragas.context_precision,
        answer_correctness: ragas.answer_correctness,
      })
    : { strengths: [], weaknesses: [] };
  const ragasRecommendations = ragas
    ? deriveRecommendations(
        {
          faithfulness: ragas.faithfulness,
          context_recall: ragas.context_recall,
          answer_relevancy: ragas.answer_relevance,
          context_precision: ragas.context_precision,
          answer_correctness: ragas.answer_correctness,
        },
        score.latency_p95_ms,
      )
    : [];
  const ragasConclusion = unified !== null ? buildConclusion(unified, ragasInsights) : null;

  const inferredCode = inferPrimaryFailureCode(score);
  const recognizedTaxonomy = score.failure_taxonomy.filter(isFailureCode);
  const failureCodes = recognizedTaxonomy.length > 0 ? recognizedTaxonomy : inferredCode ? [inferredCode] : [];

  const nodeTrace: NodeTraceEntry[] = score.node_trace ?? [];
  const bottleneckNode = nodeTrace.length > 0 ? nodeTrace.reduce((a, b) => (b.latency_ms > a.latency_ms ? b : a)) : null;
  const totalTraceLatency = nodeTrace.reduce((sum, n) => sum + n.latency_ms, 0);

  const toc: TocEntry[] = [
    { id: "sec-decision", label: "Deployment Decision" },
    { id: "sec-overview", label: "Evaluation Overview" },
    ...(score.generated_answer ? [{ id: "sec-answer", label: "Generated Answer" }] : []),
    { id: "sec-score", label: "Unified Score" },
    ...(ragas ? [{ id: "sec-ragas", label: "RAGAS Evaluation Metrics" }] : []),
    { id: "sec-platform", label: "Platform Metrics" },
    ...(nodeTrace.length > 0 ? [{ id: "sec-trace", label: "Pipeline Execution Trace" }] : []),
    ...(failureCodes.length > 0 ? [{ id: "sec-failure", label: "Failure Analysis" }] : []),
    { id: "sec-appendix", label: "Appendix" },
  ];

  const appendixPayload = buildAppendixPayload(score);

  return (
    <Document
      title={`Evaluation Report - ${pipelineName} - Run ${score.run_id}`}
      author="AutoRAG Architect"
      subject="AutoRAG Pipeline Evaluation Report"
      keywords={`autorag, evaluation, ${pipelineName}, run-${score.run_id}`}
      creator="AutoRAG Architect"
    >
      {/* ---------------------------------------------------------------- */}
      {/* Cover Page                                                       */}
      {/* ---------------------------------------------------------------- */}
      <Page size="A4" style={styles.coverPage} bookmark={{ title: "Cover" }}>
        <View style={styles.coverBar} />
        <View style={styles.coverBody}>
          <Text style={styles.coverEyebrow}>Evaluation Report</Text>
          <Text style={styles.coverTitle}>{pipelineName}</Text>
          <Text style={styles.coverSubtitle}>Evaluation Run {score.run_id}</Text>

          <View style={styles.coverMetaRow}>
            <View>
              <Text style={styles.coverMetaLabel}>Generated</Text>
              <Text style={styles.coverMetaValue}>{generatedAt}</Text>
            </View>
            <View>
              <Text style={styles.coverMetaLabel}>Report Version</Text>
              <Text style={styles.coverMetaValue}>{REPORT_VERSION}</Text>
            </View>
            <View>
              <Text style={styles.coverMetaLabel}>Status</Text>
              <Text style={[styles.coverMetaValue, { color: bandC.fg }]}>{verdictLabel}</Text>
            </View>
          </View>
        </View>
        <Text style={styles.coverBrand}>AutoRAG Architect</Text>
        <Text style={styles.coverClassification}>Internal Use Only</Text>
      </Page>

      {/* ---------------------------------------------------------------- */}
      {/* Contents -- internal <Link> jumps; page numbers are supplied by   */}
      {/* the PDF viewer's own bookmark panel, never fabricated here.       */}
      {/* ---------------------------------------------------------------- */}
      <Page size="A4" style={styles.page} bookmark={{ title: "Contents" }}>
        <PageHeader pipelineName={pipelineName} generatedAt={generatedAt} />
        <Text style={{ fontSize: 9, fontWeight: 700, color: PDF_COLORS.accent, textTransform: "uppercase", letterSpacing: 1, marginBottom: 4 }}>
          Navigation
        </Text>
        <Text style={{ fontSize: PDF_TYPE.heading, fontWeight: 700, color: PDF_COLORS.ink, marginBottom: 12 }}>Contents</Text>
        <View>
          {toc.map((entry, i) => (
            <Link key={entry.id} src={`#${entry.id}`} style={{ textDecoration: "none" }}>
              <View style={styles.tocRow}>
                <Text style={styles.tocNumber}>{String(i + 1).padStart(2, "0")}</Text>
                <Text style={styles.tocLabel}>{entry.label}</Text>
                <Text style={styles.tocHint}>Jump to section &gt;</Text>
              </View>
            </Link>
          ))}
        </View>
        <Text style={[styles.caption, { marginTop: 10 }]}>
          Use your PDF viewer&apos;s bookmarks panel for a persistent outline with real page numbers.
        </Text>
        <PageFooter reportVersion={REPORT_VERSION} />
      </Page>

      {/* ---------------------------------------------------------------- */}
      {/* Content pages                                                    */}
      {/* ---------------------------------------------------------------- */}
      <Page size="A4" style={styles.page} bookmark={{ title: "Deployment Decision & Overview" }}>
        <PageHeader pipelineName={pipelineName} generatedAt={generatedAt} />

        <Section eyebrow="Executive Summary" title="Deployment Decision" id="sec-decision">
          <View style={[styles.verdictRow, { backgroundColor: bandC.bg }]}>
            <View>
              <Text style={styles.verdictLabel}>Recommendation</Text>
              <Text style={[styles.verdictValue, { color: bandC.fg }]}>{verdictLabel}</Text>
            </View>
            {unified !== null && <Text style={[styles.verdictScore, { color: bandC.fg }]}>{unified.toFixed(3)}</Text>}
          </View>
          {unified !== null && !eligible && (
            <View style={{ marginTop: 8 }}>
              <Callout tone={hitl ? "warning" : "critical"}>
                <Text style={styles.body}>
                  {faithfulnessBlocked
                    ? `Blocked: Faithfulness (${score.faithfulness?.toFixed(2)}) is below the non-bypassable 0.70 hard floor.`
                    : !score.adversarial_passed
                      ? "Blocked: this run failed the adversarial safety benchmark (a fabricated answer was produced)."
                      : hitl
                        ? "Score falls in the 0.70-0.84 HITL band -- human approval is required before deployment."
                        : `Score ${unified.toFixed(3)} is below the 0.70 retry threshold -- the Diagnoser + Improver loop should run before redeploying.`}
                </Text>
              </Callout>
            </View>
          )}
        </Section>

        <Section title="Evaluation Overview" id="sec-overview">
          <View style={styles.grid2}>
            <View style={[styles.col, styles.kvBlock]}>
              <KeyValueRow label="Pipeline" value={pipelineName} />
              <KeyValueRow label="Run ID" value={score.run_id.slice(0, 8)} />
              <KeyValueRow label="Status" value={score.status} />
              <KeyValueRow label="Evaluation Mode" value={score.evaluation_mode ?? "Not recorded"} />
            </View>
            <View style={[styles.col, styles.kvBlock]}>
              <KeyValueRow label="LLM Provider" value={score.llm_provider_used ?? "Not recorded"} />
              <KeyValueRow label="Total Tokens" value={score.total_tokens !== null ? score.total_tokens.toLocaleString() : "Not collected"} />
              <KeyValueRow label="Cost / Query" value={score.cost_per_query_usd !== null ? `$${score.cost_per_query_usd.toFixed(5)}` : "Not collected"} />
              <KeyValueRow label="Latency (p95)" value={score.latency_p95_ms !== null ? `${score.latency_p95_ms}ms` : "Not collected"} />
            </View>
          </View>
        </Section>

        {score.generated_answer && (
          <Section title="Generated Answer" id="sec-answer">
            {question && (
              <View style={styles.answerBox}>
                <Text style={styles.answerLabel}>Question</Text>
                <Text style={styles.answerText}>{question}</Text>
              </View>
            )}
            <View style={[styles.answerBox, { marginTop: 6 }]}>
              <Text style={styles.answerLabel}>Answer</Text>
              <Text style={styles.answerText}>{score.generated_answer}</Text>
            </View>
            {score.retrieved_context_preview && score.retrieved_context_preview.length > 0 && (
              <Text style={[styles.caption, { marginTop: 6 }]}>
                Sources: page{score.retrieved_context_preview.length === 1 ? "" : "s"}{" "}
                {Array.from(
                  new Set(score.retrieved_context_preview.filter((c) => c.page_number !== null).map((c) => c.page_number as number)),
                )
                  .sort((a, b) => a - b)
                  .join(", ")}
              </Text>
            )}
          </Section>
        )}

        <PageFooter reportVersion={REPORT_VERSION} />
      </Page>

      {/* ---------------------------------------------------------------- */}
      {/* Metrics page                                                     */}
      {/* ---------------------------------------------------------------- */}
      <Page size="A4" style={styles.page} bookmark={{ title: "Unified Score & Metrics" }}>
        <PageHeader pipelineName={pipelineName} generatedAt={generatedAt} />

        {unified !== null && (
          <Section eyebrow="Score" title="Unified Score" id="sec-score">
            <View style={{ alignItems: "center", marginBottom: 6 }}>
              <UnifiedScoreGaugeSvg score={unified} />
            </View>
            <Text style={[styles.caption, { textAlign: "center" }]}>
              Score = 0.25 x Recall + 0.35 x Quality + 0.25 x Faithfulness - 0.10 x Latency - 0.05 x Cost
            </Text>
            {score.recall !== null && score.quality !== null && score.faithfulness !== null && (
              <View style={[styles.grid2, { marginTop: 10 }]}>
                <View style={styles.col}>
                  <KeyValueRow label="Recall" value={formatScorePercent(score.recall)} />
                  <KeyValueRow label="Quality" value={formatScorePercent(score.quality)} />
                </View>
                <View style={styles.col}>
                  <KeyValueRow label="Faithfulness" value={formatScorePercent(score.faithfulness)} />
                  <KeyValueRow label="Adversarial" value={score.adversarial_passed ? "Passed" : "Failed"} />
                </View>
              </View>
            )}
          </Section>
        )}

        {ragas && (
          <Section eyebrow="RAGAS Evaluation Metrics" title="Answer &amp; Retrieval Quality" id="sec-ragas">
            <View style={{ flexDirection: "row", gap: 12 }}>
              <View style={{ flex: 1 }}>
                <MetricBarChart metrics={ragasBars} width={300} />
              </View>
              <View style={{ alignItems: "center", justifyContent: "center" }}>
                <RagasRadarChart metrics={ragasBars} size={170} />
              </View>
            </View>
            {ragasConclusion && <AiInsight tone={faithfulnessBlocked ? "critical" : hitl ? "warning" : "positive"} lines={[ragasConclusion, ...ragasRecommendations]} />}
          </Section>
        )}

        <Section eyebrow="Platform Metrics" title="Cost, Latency &amp; Safety (Rule 86)" id="sec-platform">
          <View style={styles.table}>
            <View style={styles.tr}>
              <Text style={styles.th}>Metric</Text>
              <Text style={styles.th}>Value</Text>
              <Text style={styles.th}>Target</Text>
            </View>
            <View style={styles.tr}>
              <Text style={styles.td}>Latency (p95)</Text>
              <Text style={styles.td}>{score.latency_p95_ms !== null ? `${score.latency_p95_ms}ms` : "Not collected"}</Text>
              <Text style={styles.td}>&lt; 3000ms</Text>
            </View>
            <View style={styles.tr}>
              <Text style={styles.td}>Cost per Query</Text>
              <Text style={styles.td}>{score.cost_per_query_usd !== null ? `$${score.cost_per_query_usd.toFixed(5)}` : "Not collected"}</Text>
              <Text style={styles.td}>Budget-dependent</Text>
            </View>
            <View style={styles.trLast}>
              <Text style={styles.td}>Adversarial Pass Rate</Text>
              <Text style={styles.td}>{score.adversarial_passed ? "Passed" : "Failed"}</Text>
              <Text style={styles.td}>&gt;= 99.9%</Text>
            </View>
          </View>
        </Section>

        <PageFooter reportVersion={REPORT_VERSION} />
      </Page>

      {/* ---------------------------------------------------------------- */}
      {/* Pipeline execution trace (real node_trace, optional field)        */}
      {/* ---------------------------------------------------------------- */}
      {nodeTrace.length > 0 && (
        <Page size="A4" style={styles.page} bookmark={{ title: "Pipeline Execution Trace" }}>
          <PageHeader pipelineName={pipelineName} generatedAt={generatedAt} />
          <Section eyebrow="Orchestration" title="Pipeline Execution Trace" id="sec-trace">
            <Text style={[styles.caption, { marginBottom: 8 }]}>
              Per-LangGraph-node latency for this run (GraphState.execution_trace). This is orchestration
              timing, not the separate Retrieval Explorer 4-stage breakdown (rewrite/embedding/hybrid/rerank),
              which is only recorded for ad-hoc retrieval queries.
            </Text>
            <LatencyBreakdownChart bars={nodeTrace.map((n) => ({ label: nodeLabel(n.node), latencyMs: n.latency_ms }))} />
            {bottleneckNode && totalTraceLatency > 0 && (
              <AiInsight
                tone={bottleneckNode.latency_ms / totalTraceLatency > 0.4 ? "warning" : "neutral"}
                lines={[
                  `${nodeLabel(bottleneckNode.node)} is the slowest node -- ${bottleneckNode.latency_ms}ms (${Math.round((bottleneckNode.latency_ms / totalTraceLatency) * 100)}% of total orchestration time).`,
                ]}
              />
            )}
          </Section>
          <PageFooter reportVersion={REPORT_VERSION} />
        </Page>
      )}

      {/* ---------------------------------------------------------------- */}
      {/* Failure analysis                                                 */}
      {/* ---------------------------------------------------------------- */}
      {failureCodes.length > 0 && (
        <Page size="A4" style={styles.page} bookmark={{ title: "Failure Analysis" }}>
          <PageHeader pipelineName={pipelineName} generatedAt={generatedAt} />
          <Section eyebrow="Diagnoser" title="Failure Analysis" id="sec-failure">
            {failureCodes.map((code) => (
              <View key={code} style={[styles.kvBlock, { marginBottom: 8 }]}>
                <View style={{ flexDirection: "row", justifyContent: "space-between", marginBottom: 4 }}>
                  <Text style={{ fontSize: 10.5, fontWeight: 700, color: PDF_COLORS.ink }}>
                    {code} - {FAILURE_CODE_INFO[code].label}
                  </Text>
                  <Text style={{ fontSize: 9, fontWeight: 700, color: PDF_COLORS.retry }}>
                    {FAILURE_SEVERITY[code].severity} severity
                  </Text>
                </View>
                <Text style={styles.body}>{FAILURE_CODE_INFO[code].description}</Text>
                <Text style={[styles.caption, { marginTop: 4 }]}>{FAILURE_SEVERITY[code].impact}</Text>
              </View>
            ))}
            {recognizedTaxonomy.length === 0 && inferredCode && (
              <Text style={styles.caption}>
                Inferred from raw metrics -- Diagnoser had not yet classified this run when the report was
                generated.
              </Text>
            )}
            <AiInsight
              tone="critical"
              lines={failureCodes.map((code) => RECOMMENDATIONS[code])}
            />
          </Section>
          <PageFooter reportVersion={REPORT_VERSION} />
        </Page>
      )}

      {/* ---------------------------------------------------------------- */}
      {/* Appendix                                                         */}
      {/* ---------------------------------------------------------------- */}
      <Page size="A4" style={styles.page} bookmark={{ title: "Appendix" }}>
        <PageHeader pipelineName={pipelineName} generatedAt={generatedAt} />
        <Section eyebrow="Appendix" title="Raw Evaluation Data" id="sec-appendix" wrap>
          {score.score_provenance && (
            <>
              <Text style={styles.appendixLabel}>Score Provenance ({score.score_provenance.formula_version})</Text>
              <View style={styles.table}>
                <View style={styles.tr}>
                  <Text style={styles.th}>Input</Text>
                  <Text style={styles.th}>Value</Text>
                  <Text style={styles.th}>Weight</Text>
                </View>
                <View style={styles.tr}>
                  <Text style={styles.td}>Recall</Text>
                  <Text style={styles.td}>{score.score_provenance.recall_input.toFixed(3)}</Text>
                  <Text style={styles.td}>{score.score_provenance.weights.recall}</Text>
                </View>
                <View style={styles.tr}>
                  <Text style={styles.td}>Quality</Text>
                  <Text style={styles.td}>{score.score_provenance.quality_input.toFixed(3)}</Text>
                  <Text style={styles.td}>{score.score_provenance.weights.quality}</Text>
                </View>
                <View style={styles.tr}>
                  <Text style={styles.td}>Faithfulness</Text>
                  <Text style={styles.td}>{score.score_provenance.faithfulness_input.toFixed(3)}</Text>
                  <Text style={styles.td}>{score.score_provenance.weights.faithfulness}</Text>
                </View>
                <View style={styles.tr}>
                  <Text style={styles.td}>Latency Penalty</Text>
                  <Text style={styles.td}>{score.score_provenance.latency_penalty.toFixed(4)}</Text>
                  <Text style={styles.td}>{score.score_provenance.weights.latency}</Text>
                </View>
                <View style={styles.trLast}>
                  <Text style={styles.td}>Cost Penalty</Text>
                  <Text style={styles.td}>{score.score_provenance.cost_penalty.toFixed(4)}</Text>
                  <Text style={styles.td}>{score.score_provenance.weights.cost}</Text>
                </View>
              </View>
            </>
          )}

          <Text style={styles.appendixLabel}>Evaluation Data (JSON)</Text>
          <Text style={styles.appendixMono}>{JSON.stringify(appendixPayload, null, 2)}</Text>

          <View style={{ marginTop: 12, borderTopWidth: 1, borderTopColor: PDF_COLORS.border, paddingTop: 8 }}>
            <Text style={styles.appendixLabel}>Content Integrity Hash</Text>
            <Text style={[styles.body, { fontFamily: "Courier", fontSize: 8 }]}>{integrityHash}</Text>
            <Text style={[styles.caption, { marginTop: 3 }]}>
              SHA-256 of the evaluation data above. Not a cryptographic signature -- recompute over the
              JSON block to verify this report was not edited after export.
            </Text>
          </View>
        </Section>
        <PageFooter reportVersion={REPORT_VERSION} />
      </Page>
    </Document>
  );
}
