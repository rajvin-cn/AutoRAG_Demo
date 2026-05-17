# 🛡️ AutoRAG ARCHITECT: 9-AGENT LOOP 🛡️

## 🚀 v2.4 ENGINEERING SYSTEM 🚀

---

# AutoRAG Engineering Provenance

**Project Leads**: Mahesh Kumar, Bhavesh Patel
**Project Mentor**: Vikas Kumar
**Project Guide**: Sudhanshu Kumar, Euron Consulting
**Status**: v2.4 SOT Aligned | **Updated**: 16-May-2026 17:01 (IST)

---

# Create Ingestion Agent Skill

## Purpose

Build the node responsible for raw document intake, PII masking, and advanced chunking.

## Requirements

- **OCR**: Handle multi-page PDFs using `pypdf` or `Camelot`.
- **PII Scan**: Mandatory Presidio pass; flag results in `audit_log`.
- **Strategy Choice**:
  - Narrative -> Semantic.
  - > 50 Pages -> Hierarchical (Parent/Child).
  - Cross-reference -> Late Chunking.

## Anti-Patterns

- **Unlabeled Chunks**: Storing chunks without `source_uri` or `page_number`.
- **Plain Text**: Ignoring table structures in financial/legal docs.
