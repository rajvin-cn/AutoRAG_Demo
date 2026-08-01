/**
 * Benchmark Report (PDF Phase 3, part 2) -- renders directly from a real
 * BatchRunSummary + its BatchEvaluation rows (the same data ResultsTab in
 * EvaluationCenterClient.tsx already displays for a completed batch run).
 * Metric averages / conclusion / recommendations are passed in as props
 * rather than recomputed here, so the PDF can never disagree with the
 * on-screen numbers -- both read the exact same derived values.
 */

import { Document, Page, StyleSheet, Text, View } from "@react-pdf/renderer";

import type { BatchEvaluation, BatchRun, BatchRunSummary } from "@/types";
import { formatScorePercent } from "@/lib/score";

import { MetricBarChart } from "@/lib/pdf/charts";
import { AiInsight, PageFooter, PageHeader, Section } from "@/lib/pdf/layout";
import { PDF_COLORS, PDF_TYPE } from "@/lib/pdf/theme";

const REPORT_VERSION = "v1.0";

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

  statRow: { flexDirection: "row", gap: 12, marginBottom: 4 },
  statBox: { flex: 1, borderWidth: 1, borderColor: PDF_COLORS.border, borderRadius: 3, padding: 10 },
  statLabel: { fontSize: 8, color: PDF_COLORS.muted, textTransform: "uppercase" },
  statValue: { fontSize: 16, fontWeight: 700, color: PDF_COLORS.ink, marginTop: 3 },

  table: { borderWidth: 1, borderColor: PDF_COLORS.border, borderRadius: 3 },
  tr: { flexDirection: "row", borderBottomWidth: 1, borderBottomColor: PDF_COLORS.border },
  trLast: { flexDirection: "row" },
  th: { flex: 1, padding: 6, fontSize: 8, fontWeight: 700, color: PDF_COLORS.muted, textTransform: "uppercase", backgroundColor: PDF_COLORS.surface },
  td: { flex: 1, padding: 6, fontSize: PDF_TYPE.body, color: PDF_COLORS.body },

  appendixMono: { fontFamily: "Courier", fontSize: 8, color: PDF_COLORS.body, backgroundColor: PDF_COLORS.surface, padding: 10, borderRadius: 3, lineHeight: 1.4 },
});

function formatDate(d: Date): string {
  return d.toLocaleString("en-US", { dateStyle: "medium", timeStyle: "short" });
}

interface BenchmarkReportDocumentProps {
  pipelineName: string;
  batchRun: BatchRun;
  summary: BatchRunSummary;
  results: BatchEvaluation[];
  conclusion: string;
  recommendations: string[];
}

export function BenchmarkReportDocument({
  pipelineName,
  batchRun,
  summary,
  results,
  conclusion,
  recommendations,
}: BenchmarkReportDocumentProps) {
  const generatedAt = formatDate(new Date());
  const metricAverages = summary.summary.metric_averages;
  const worstScoring = [...summary.worst_scoring].sort(
    (a, b) => (a.unified_score ?? 1) - (b.unified_score ?? 1),
  );

  return (
    <Document
      title={`Benchmark Report - ${pipelineName} - Batch ${batchRun.id}`}
      author="AutoRAG Architect"
      subject="AutoRAG Batch Evaluation Benchmark Report"
      keywords={`autorag, benchmark, ${pipelineName}, batch-${batchRun.id}`}
      creator="AutoRAG Architect"
    >
      <Page size="A4" style={styles.coverPage} bookmark={{ title: "Cover" }}>
        <View style={styles.coverBar} />
        <View style={styles.coverBody}>
          <Text style={styles.coverEyebrow}>Benchmark Report</Text>
          <Text style={styles.coverTitle}>{pipelineName}</Text>
          <Text style={styles.coverSubtitle}>Batch Run {batchRun.id.slice(0, 8)}</Text>
        </View>
        <Text style={styles.coverBrand}>AutoRAG Architect</Text>
        <Text style={styles.coverClassification}>Internal Use Only</Text>
      </Page>

      <Page size="A4" style={styles.page} bookmark={{ title: "Summary" }}>
        <PageHeader pipelineName={pipelineName} generatedAt={generatedAt} />

        <Section eyebrow="Executive Summary" title="Benchmark Overview">
          <View style={styles.statRow}>
            <View style={styles.statBox}>
              <Text style={styles.statLabel}>Questions</Text>
              <Text style={styles.statValue}>{results.length}</Text>
            </View>
            <View style={styles.statBox}>
              <Text style={styles.statLabel}>Unified Score (avg)</Text>
              <Text style={styles.statValue}>{formatScorePercent(summary.summary.average_unified_score)}</Text>
            </View>
            <View style={styles.statBox}>
              <Text style={styles.statLabel}>Low-Scoring</Text>
              <Text style={styles.statValue}>{summary.summary.low_score_count}</Text>
            </View>
            <View style={styles.statBox}>
              <Text style={styles.statLabel}>Status</Text>
              <Text style={styles.statValue}>{batchRun.status}</Text>
            </View>
          </View>
        </Section>

        {metricAverages && (
          <Section eyebrow="RAGAS Evaluation Metrics" title="Average Metrics Across the Batch">
            <MetricBarChart
              metrics={[
                { label: "Faithfulness", value: metricAverages.faithfulness, target: 0.8, hardBlockBelow: 0.7 },
                { label: "Context Recall", value: metricAverages.context_recall, target: 0.85 },
                { label: "Answer Relevancy", value: metricAverages.answer_relevancy, target: 0.8 },
                { label: "Context Precision", value: metricAverages.context_precision, target: 0.8 },
                { label: "Answer Correctness", value: metricAverages.answer_correctness, target: 0.8 },
              ]}
            />
          </Section>
        )}

        <Section title="AI Insights">
          <AiInsight tone="neutral" lines={[conclusion, ...recommendations]} />
        </Section>

        <PageFooter reportVersion={REPORT_VERSION} />
      </Page>

      <Page size="A4" style={styles.page} bookmark={{ title: "Failure Analysis" }}>
        <PageHeader pipelineName={pipelineName} generatedAt={generatedAt} />
        <Section eyebrow="Failure Analysis" title="Lowest-Scoring Questions">
          {worstScoring.length === 0 ? (
            <Text style={{ fontSize: PDF_TYPE.body, color: PDF_COLORS.muted }}>
              No low-scoring questions were flagged for this batch.
            </Text>
          ) : (
            <View style={styles.table}>
              <View style={styles.tr}>
                <Text style={styles.th}>Question ID</Text>
                <Text style={styles.th}>Unified Score</Text>
                <Text style={styles.th}>Faithfulness</Text>
                <Text style={styles.th}>Status</Text>
              </View>
              {worstScoring.map((row, i) => (
                <View style={i === worstScoring.length - 1 ? styles.trLast : styles.tr} key={row.id}>
                  <Text style={styles.td}>{row.golden_question_id.slice(0, 8)}</Text>
                  <Text style={styles.td}>{row.unified_score !== null ? formatScorePercent(row.unified_score) : "Not collected"}</Text>
                  <Text style={styles.td}>{row.faithfulness !== null ? formatScorePercent(row.faithfulness) : "Not collected"}</Text>
                  <Text style={styles.td}>{row.error_message ?? row.status}</Text>
                </View>
              ))}
            </View>
          )}
        </Section>
        <PageFooter reportVersion={REPORT_VERSION} />
      </Page>

      <Page size="A4" style={styles.page} bookmark={{ title: "Appendix" }}>
        <PageHeader pipelineName={pipelineName} generatedAt={generatedAt} />
        <Section eyebrow="Appendix" title="Raw Batch Data" wrap>
          <Text style={styles.appendixMono}>
            {JSON.stringify(
              {
                batch_run_id: batchRun.id,
                pipeline_id: batchRun.pipeline_id,
                dataset_version_id: batchRun.dataset_version_id,
                status: batchRun.status,
                started_at: batchRun.started_at,
                completed_at: batchRun.completed_at,
                summary: summary.summary,
                worst_scoring_count: summary.worst_scoring.length,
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
