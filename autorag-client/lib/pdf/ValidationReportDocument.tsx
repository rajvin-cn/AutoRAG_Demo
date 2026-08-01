/**
 * Deployment Validation Report (PDF Phase 3, part 3) -- renders directly from
 * the same data DeploymentCenter.tsx already displays: the candidate's
 * ScoreResult, the real deployment-gate decision, the current production
 * deployment (if any), and deployment history. Never fabricates a metric --
 * "Not collected" for anything null on the underlying ScoreResult/Deployment.
 */

import { Document, Page, StyleSheet, Text, View } from "@react-pdf/renderer";

import type { Deployment, ScoreResult } from "@/types";
import { formatScorePercent, isHardBlock, scoreBand } from "@/lib/score";
import { parseRagasBreakdown } from "@/lib/observer";

import { UnifiedScoreGaugeSvg } from "@/lib/pdf/charts";
import { AiInsight, KeyValueRow, PageFooter, PageHeader, Section } from "@/lib/pdf/layout";
import { bandColors, PDF_COLORS, PDF_TYPE } from "@/lib/pdf/theme";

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

  verdictRow: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", padding: 14, borderRadius: 3 },
  verdictLabel: { fontSize: 9, textTransform: "uppercase", letterSpacing: 0.5, color: PDF_COLORS.muted, marginBottom: 2 },
  verdictValue: { fontSize: 16, fontWeight: 700 },
  verdictScore: { fontSize: 26, fontWeight: 700 },

  table: { borderWidth: 1, borderColor: PDF_COLORS.border, borderRadius: 3 },
  tr: { flexDirection: "row", borderBottomWidth: 1, borderBottomColor: PDF_COLORS.border },
  trLast: { flexDirection: "row" },
  th: { flex: 1, padding: 6, fontSize: 8, fontWeight: 700, color: PDF_COLORS.muted, textTransform: "uppercase", backgroundColor: PDF_COLORS.surface },
  td: { flex: 1, padding: 6, fontSize: PDF_TYPE.body, color: PDF_COLORS.body },
  kvBlock: { borderWidth: 1, borderColor: PDF_COLORS.border, borderRadius: 3, padding: 10, marginBottom: 10 },

  appendixMono: { fontFamily: "Courier", fontSize: 8, color: PDF_COLORS.body, backgroundColor: PDF_COLORS.surface, padding: 10, borderRadius: 3, lineHeight: 1.4 },
});

function formatDate(d: Date): string {
  return d.toLocaleString("en-US", { dateStyle: "medium", timeStyle: "short" });
}

interface ValidationReportDocumentProps {
  pipelineName: string;
  score: ScoreResult;
  currentProductionDeployment: Deployment | null;
  history: Deployment[];
}

export function ValidationReportDocument({
  pipelineName,
  score,
  currentProductionDeployment,
  history,
}: ValidationReportDocumentProps) {
  const generatedAt = formatDate(new Date());
  const unified = score.unified_score;
  const band = unified !== null ? scoreBand(unified) : null;
  const bandC = band ? bandColors(band) : bandColors("retry");
  const faithfulnessBlocked = isHardBlock(score.faithfulness);
  const eligible = band === "deploy" && score.adversarial_passed && !faithfulnessBlocked;
  const hitl = band === "hitl" && score.adversarial_passed && !faithfulnessBlocked;
  const verdictLabel = unified === null ? "Not Evaluated" : eligible ? "Deploy Eligible" : hitl ? "HITL Approval Required" : "Hard Block";

  const ragas = parseRagasBreakdown(score.ragas_metrics);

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
          <Text style={styles.coverSubtitle}>Candidate Run {score.run_id.slice(0, 8)}</Text>
        </View>
        <Text style={styles.coverBrand}>AutoRAG Architect</Text>
        <Text style={styles.coverClassification}>Internal Use Only</Text>
      </Page>

      <Page size="A4" style={styles.page} bookmark={{ title: "Deployment Decision" }}>
        <PageHeader pipelineName={pipelineName} generatedAt={generatedAt} />

        <Section eyebrow="Executive Summary" title="Deployment Decision">
          <View style={[styles.verdictRow, { backgroundColor: bandC.bg }]}>
            <View>
              <Text style={styles.verdictLabel}>Recommendation</Text>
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

        <Section title="Unified Score">
          <View style={{ alignItems: "center" }}>
            <UnifiedScoreGaugeSvg score={unified ?? 0} />
          </View>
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

        <PageFooter reportVersion={REPORT_VERSION} />
      </Page>

      <Page size="A4" style={styles.page} bookmark={{ title: "Current vs Candidate" }}>
        <PageHeader pipelineName={pipelineName} generatedAt={generatedAt} />

        <Section title="Current Production vs Candidate">
          <View style={styles.table}>
            <View style={styles.tr}>
              <Text style={styles.th}>Metric</Text>
              <Text style={styles.th}>Current Production</Text>
              <Text style={styles.th}>Candidate</Text>
            </View>
            <View style={styles.trLast}>
              <Text style={styles.td}>Unified Score</Text>
              <Text style={styles.td}>
                {currentProductionDeployment?.unified_score_at_deploy !== null &&
                currentProductionDeployment?.unified_score_at_deploy !== undefined
                  ? formatScorePercent(currentProductionDeployment.unified_score_at_deploy)
                  : "No production deployment yet"}
              </Text>
              <Text style={styles.td}>{formatScorePercent(unified)}</Text>
            </View>
          </View>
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

        <PageFooter reportVersion={REPORT_VERSION} />
      </Page>

      <Page size="A4" style={styles.page}>
        <PageHeader pipelineName={pipelineName} generatedAt={generatedAt} />
        <Section eyebrow="Appendix" title="Raw Validation Data" wrap>
          <View style={styles.kvBlock}>
            <KeyValueRow label="Run ID" value={score.run_id} />
            <KeyValueRow label="Status" value={score.status} />
          </View>
          <Text style={styles.appendixMono}>
            {JSON.stringify(
              {
                run_id: score.run_id,
                unified_score: score.unified_score,
                faithfulness: score.faithfulness,
                adversarial_passed: score.adversarial_passed,
                ragas_metrics: score.ragas_metrics,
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
