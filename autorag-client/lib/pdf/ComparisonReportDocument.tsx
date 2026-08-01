/**
 * Comparison Report (PDF Phase 3, EPIC-07/EPIC-04b overlap resolved here --
 * built once against the shared lib/pdf/ framework instead of twice).
 * Renders directly from two real PipelineVersionSummary rows (the same data
 * VersionHistoryTable.tsx already displays) -- never fabricated metrics, and
 * "—"/"Not collected" for any version with no completed evaluation.
 */

import { Document, Page, StyleSheet, Text, View } from "@react-pdf/renderer";

import type { PipelineVersionSummary } from "@/types";
import { formatScorePercent } from "@/lib/score";

import { MetricBarChart } from "@/lib/pdf/charts";
import { AiInsight, KeyValueRow, PageFooter, PageHeader, Section } from "@/lib/pdf/layout";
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

  table: { borderWidth: 1, borderColor: PDF_COLORS.border, borderRadius: 3 },
  tr: { flexDirection: "row", borderBottomWidth: 1, borderBottomColor: PDF_COLORS.border },
  trLast: { flexDirection: "row" },
  th: { flex: 1, padding: 6, fontSize: 8, fontWeight: 700, color: PDF_COLORS.muted, textTransform: "uppercase", backgroundColor: PDF_COLORS.surface },
  td: { flex: 1, padding: 6, fontSize: PDF_TYPE.body, color: PDF_COLORS.body },
  kvBlock: { borderWidth: 1, borderColor: PDF_COLORS.border, borderRadius: 3, padding: 10, marginBottom: 10 },
  grid2: { flexDirection: "row", gap: 16 },
  col: { flex: 1 },
});

function formatDate(d: Date): string {
  return d.toLocaleString("en-US", { dateStyle: "medium", timeStyle: "short" });
}

function metricRow(
  label: string,
  a: number | null,
  b: number | null,
  fmt: (v: number) => string,
  higherIsBetter: boolean,
) {
  const delta = a !== null && b !== null ? b - a : null;
  const better = delta === null ? null : higherIsBetter ? delta > 0 : delta < 0;
  const worse = delta === null ? null : higherIsBetter ? delta < 0 : delta > 0;
  const color = better ? PDF_COLORS.deploy : worse ? PDF_COLORS.retry : PDF_COLORS.muted;
  const status = delta === null ? "—" : better ? "Improved" : worse ? "Regressed" : "Unchanged";
  return (
    <View style={styles.tr} key={label}>
      <Text style={styles.td}>{label}</Text>
      <Text style={styles.td}>{a !== null ? fmt(a) : "Not collected"}</Text>
      <Text style={styles.td}>{b !== null ? fmt(b) : "Not collected"}</Text>
      <Text style={[styles.td, { color, fontWeight: 700 }]}>{status}</Text>
    </View>
  );
}

interface ComparisonReportDocumentProps {
  pipelineName: string;
  versionA: PipelineVersionSummary;
  versionB: PipelineVersionSummary;
}

export function ComparisonReportDocument({ pipelineName, versionA, versionB }: ComparisonReportDocumentProps) {
  const generatedAt = formatDate(new Date());
  const scoreDelta =
    versionA.unified_score !== null && versionB.unified_score !== null
      ? versionB.unified_score - versionA.unified_score
      : null;
  const recommendation =
    scoreDelta === null
      ? "At least one version has no completed evaluation -- run an evaluation on both before drawing a conclusion."
      : scoreDelta > 0.001
        ? `v${versionB.version_number} improves on v${versionA.version_number} by ${formatScorePercent(Math.abs(scoreDelta))}. Recommend promoting v${versionB.version_number} pending deployment gate checks.`
        : scoreDelta < -0.001
          ? `v${versionB.version_number} regresses vs v${versionA.version_number} by ${formatScorePercent(Math.abs(scoreDelta))}. Recommend keeping v${versionA.version_number} or investigating the regression via Diagnoser.`
          : `v${versionA.version_number} and v${versionB.version_number} score within 0.001 of each other -- no meaningful quality difference.`;

  const chunkStrategyChanged = versionA.chunk_strategy !== versionB.chunk_strategy;
  const embeddingModelChanged = versionA.embedding_model !== versionB.embedding_model;

  return (
    <Document
      title={`Comparison Report - ${pipelineName} - v${versionA.version_number} vs v${versionB.version_number}`}
      author="AutoRAG Architect"
      subject="AutoRAG Pipeline Version Comparison Report"
      keywords={`autorag, comparison, ${pipelineName}, v${versionA.version_number}, v${versionB.version_number}`}
      creator="AutoRAG Architect"
    >
      <Page size="A4" style={styles.coverPage} bookmark={{ title: "Cover" }}>
        <View style={styles.coverBar} />
        <View style={styles.coverBody}>
          <Text style={styles.coverEyebrow}>Comparison Report</Text>
          <Text style={styles.coverTitle}>{pipelineName}</Text>
          <Text style={styles.coverSubtitle}>
            v{versionA.version_number} vs v{versionB.version_number}
          </Text>
        </View>
        <Text style={styles.coverBrand}>AutoRAG Architect</Text>
        <Text style={styles.coverClassification}>Internal Use Only</Text>
      </Page>

      <Page size="A4" style={styles.page} bookmark={{ title: "Comparison" }}>
        <PageHeader pipelineName={pipelineName} generatedAt={generatedAt} />

        <Section eyebrow="Recommendation" title="Version Comparison Summary">
          <AiInsight tone={scoreDelta !== null && scoreDelta > 0.001 ? "positive" : scoreDelta !== null && scoreDelta < -0.001 ? "critical" : "neutral"} lines={[recommendation]} />
        </Section>

        <Section title="Metric Comparison">
          <View style={styles.table}>
            <View style={styles.tr}>
              <Text style={styles.th}>Metric</Text>
              <Text style={styles.th}>{`v${versionA.version_number}`}</Text>
              <Text style={styles.th}>{`v${versionB.version_number}`}</Text>
              <Text style={styles.th}>Status</Text>
            </View>
            {metricRow("Unified Score", versionA.unified_score, versionB.unified_score, (v) => formatScorePercent(v), true)}
            {metricRow("Recall", versionA.recall, versionB.recall, (v) => formatScorePercent(v), true)}
            {metricRow("Latency (p95)", versionA.latency_p95_ms, versionB.latency_p95_ms, (v) => `${v}ms`, false)}
            <View style={styles.trLast}>
              <Text style={styles.td}>Cost / Query</Text>
              <Text style={styles.td}>{versionA.cost_usd !== null ? `$${versionA.cost_usd.toFixed(4)}` : "Not collected"}</Text>
              <Text style={styles.td}>{versionB.cost_usd !== null ? `$${versionB.cost_usd.toFixed(4)}` : "Not collected"}</Text>
              <Text style={styles.td}>—</Text>
            </View>
          </View>
        </Section>

        {versionA.unified_score !== null && versionB.unified_score !== null && (
          <Section title="Score Chart">
            <MetricBarChart
              metrics={[
                { label: `v${versionA.version_number} Unified Score`, value: versionA.unified_score, target: 0.85 },
                { label: `v${versionB.version_number} Unified Score`, value: versionB.unified_score, target: 0.85 },
                ...(versionA.recall !== null && versionB.recall !== null
                  ? [
                      { label: `v${versionA.version_number} Recall`, value: versionA.recall, target: 0.8 },
                      { label: `v${versionB.version_number} Recall`, value: versionB.recall, target: 0.8 },
                    ]
                  : []),
              ]}
            />
          </Section>
        )}

        <Section title="What Changed?">
          <View style={styles.grid2}>
            <View style={[styles.col, styles.kvBlock]}>
              <KeyValueRow label={`v${versionA.version_number} Chunk Strategy`} value={versionA.chunk_strategy} />
              <KeyValueRow label={`v${versionA.version_number} Embedding Model`} value={versionA.embedding_model} />
            </View>
            <View style={[styles.col, styles.kvBlock]}>
              <KeyValueRow label={`v${versionB.version_number} Chunk Strategy`} value={versionB.chunk_strategy} />
              <KeyValueRow label={`v${versionB.version_number} Embedding Model`} value={versionB.embedding_model} />
            </View>
          </View>
          {!chunkStrategyChanged && !embeddingModelChanged && (
            <Text style={{ fontSize: PDF_TYPE.caption, color: PDF_COLORS.muted }}>
              No chunk strategy or embedding model change between these versions -- any score difference
              comes from retrieval/prompt configuration not captured in this summary.
            </Text>
          )}
        </Section>

        <PageFooter reportVersion={REPORT_VERSION} />
      </Page>
    </Document>
  );
}
