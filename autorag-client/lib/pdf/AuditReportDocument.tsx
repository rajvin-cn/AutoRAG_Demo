/**
 * Audit Report (PDF Phase 4, EPIC-09 Audit Logs redesign) -- renders the
 * currently-loaded page of real AuditEvent rows (same scope limitation as
 * the existing CSV/JSON export: there is no server-side export-all endpoint,
 * so this covers what's fetched, not every event ever recorded). Reuses the
 * shared lib/pdf/ framework.
 */

import { Document, Page, StyleSheet, Text, View } from "@react-pdf/renderer";

import type { AuditEvent } from "@/types";
import { auditCategory, auditSeverity, describeAuditEvent } from "@/lib/audit-insights";

import { PageFooter, PageHeader, Section } from "@/lib/pdf/layout";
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

  statRow: { flexDirection: "row", gap: 10, marginBottom: 4, flexWrap: "wrap" },
  statBox: { flexGrow: 1, flexBasis: "22%", borderWidth: 1, borderColor: PDF_COLORS.border, borderRadius: 3, padding: 8 },
  statLabel: { fontSize: 7.5, color: PDF_COLORS.muted, textTransform: "uppercase" },
  statValue: { fontSize: 14, fontWeight: 700, color: PDF_COLORS.ink, marginTop: 3 },

  table: { borderWidth: 1, borderColor: PDF_COLORS.border, borderRadius: 3 },
  tr: { flexDirection: "row", borderBottomWidth: 1, borderBottomColor: PDF_COLORS.border },
  trLast: { flexDirection: "row" },
  th: { flex: 1, padding: 5, fontSize: 7.5, fontWeight: 700, color: PDF_COLORS.muted, textTransform: "uppercase", backgroundColor: PDF_COLORS.surface },
  td: { flex: 1, padding: 5, fontSize: 8.5, color: PDF_COLORS.body },
});

function formatDate(d: Date): string {
  return d.toLocaleString("en-US", { dateStyle: "medium", timeStyle: "short" });
}

function severityColor(sev: string): string {
  return sev === "Critical" ? PDF_COLORS.retry : sev === "Warning" ? PDF_COLORS.hitl : PDF_COLORS.muted;
}

interface AuditReportDocumentProps {
  items: AuditEvent[];
}

export function AuditReportDocument({ items }: AuditReportDocumentProps) {
  const generatedAt = formatDate(new Date());
  const critical = items.filter((e) => auditSeverity(e.event_type) === "Critical").length;
  const warning = items.filter((e) => auditSeverity(e.event_type) === "Warning").length;
  const rollbacks = items.filter((e) => e.event_type === "rollback_triggered").length;
  const security = items.filter((e) => auditCategory(e.event_type) === "Security").length;

  return (
    <Document
      title="Audit Report - AutoRAG Architect"
      author="AutoRAG Architect"
      subject="AutoRAG Audit Log Report"
      keywords="autorag, audit, compliance"
      creator="AutoRAG Architect"
    >
      <Page size="A4" style={styles.coverPage} bookmark={{ title: "Cover" }}>
        <View style={styles.coverBar} />
        <View style={styles.coverBody}>
          <Text style={styles.coverEyebrow}>Audit Report</Text>
          <Text style={styles.coverTitle}>AutoRAG Architect</Text>
          <Text style={styles.coverSubtitle}>{items.length} events &middot; generated {generatedAt}</Text>
        </View>
        <Text style={styles.coverBrand}>AutoRAG Architect</Text>
        <Text style={styles.coverClassification}>Internal Use Only</Text>
      </Page>

      <Page size="A4" style={styles.page} bookmark={{ title: "Summary" }}>
        <PageHeader pipelineName="Audit Log" generatedAt={generatedAt} />
        <Section eyebrow="Executive Summary" title="Audit Summary">
          <View style={styles.statRow}>
            <View style={styles.statBox}>
              <Text style={styles.statLabel}>Total Events</Text>
              <Text style={styles.statValue}>{items.length}</Text>
            </View>
            <View style={styles.statBox}>
              <Text style={styles.statLabel}>Critical</Text>
              <Text style={[styles.statValue, { color: PDF_COLORS.retry }]}>{critical}</Text>
            </View>
            <View style={styles.statBox}>
              <Text style={styles.statLabel}>Warning</Text>
              <Text style={[styles.statValue, { color: PDF_COLORS.hitl }]}>{warning}</Text>
            </View>
            <View style={styles.statBox}>
              <Text style={styles.statLabel}>Rollbacks</Text>
              <Text style={styles.statValue}>{rollbacks}</Text>
            </View>
            <View style={styles.statBox}>
              <Text style={styles.statLabel}>Security Events</Text>
              <Text style={styles.statValue}>{security}</Text>
            </View>
          </View>
          <Text style={{ fontSize: PDF_TYPE.caption, color: PDF_COLORS.muted, marginTop: 6 }}>
            Covers the currently loaded page of audit events -- there is no server-side export-all
            endpoint, so this is not necessarily the platform&apos;s full audit history.
          </Text>
        </Section>
        <PageFooter reportVersion={REPORT_VERSION} />
      </Page>

      <Page size="A4" style={styles.page} bookmark={{ title: "Events" }}>
        <PageHeader pipelineName="Audit Log" generatedAt={generatedAt} />
        <Section title="Event Log" wrap>
          {items.length === 0 ? (
            <Text style={{ fontSize: PDF_TYPE.body, color: PDF_COLORS.muted }}>No events to report.</Text>
          ) : (
            <View style={styles.table}>
              <View style={styles.tr}>
                <Text style={styles.th}>Time</Text>
                <Text style={styles.th}>Severity</Text>
                <Text style={[styles.th, { flex: 2 }]}>Description</Text>
                <Text style={styles.th}>Trace ID</Text>
              </View>
              {items.map((event, i) => {
                const sev = auditSeverity(event.event_type);
                return (
                  <View style={i === items.length - 1 ? styles.trLast : styles.tr} key={event.id}>
                    <Text style={styles.td}>{new Date(event.created_at).toLocaleString()}</Text>
                    <Text style={[styles.td, { color: severityColor(sev), fontWeight: 700 }]}>{sev}</Text>
                    <Text style={[styles.td, { flex: 2 }]}>{describeAuditEvent(event)}</Text>
                    <Text style={styles.td}>{event.x_trace_id ? event.x_trace_id.slice(0, 8) : "—"}</Text>
                  </View>
                );
              })}
            </View>
          )}
        </Section>
        <PageFooter reportVersion={REPORT_VERSION} />
      </Page>
    </Document>
  );
}
