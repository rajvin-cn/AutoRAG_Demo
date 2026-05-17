# 🛡️ AutoRAG ARCHITECT: 9-AGENT LOOP 🛡️

## 🚀 v2.4 ENGINEERING SYSTEM 🚀

---

# AutoRAG Engineering Provenance

**Project Leads**: Mahesh Kumar, Bhavesh Patel
**Project Mentor**: Vikas Kumar
**Project Guide**: Sudhanshu Kumar, Euron Consulting
**Status**: v2.4 SOT Aligned | **Updated**: 16-May-2026 17:01 (IST)

---

# Create Qdrant Collection Skill

## Purpose

Initialize and configure vector collections for a new pipeline version.

## Configuration (v1.1)

- **Naming**: `autorag_{pipeline_id}_{version}`.
- **Distance**: `Cosine`.
- **HNSW**: `m=16`, `ef_construct=200`.

## Mandatory Payload Fields

- `chunk_id` (UUID)
- `source_doc_id` (UUID)
- `chunk_strategy` (e.g., 'hierarchical')
- `embedding_model`

## Anti-Patterns

- **Mutable Collections**: Updating vectors in an active collection; always create a new versioned collection.
- **Missing Filters**: Querying without `organization_id` tenancy filter.
