# 🛡️ AutoRAG ARCHITECT: 9-AGENT LOOP 🛡️

## 🚀 v2.4 ENGINEERING SYSTEM 🚀

---

# AutoRAG Engineering Provenance

**Project Leads**: Mahesh Kumar, Bhavesh Patel
**Project Mentor**: Vikas Kumar
**Project Guide**: Sudhanshu Kumar, Euron Consulting
**Status**: v2.4 SOT Aligned | **Updated**: 16-May-2026 17:01 (IST)

---

---

paths:

- backend/tests/\*\*
- frontend/**tests**/\*\*

---

# Testing Standards

## 1. Acceptable KPIs (v2.4)

- **Unified Score**: ≥ 0.80
- **Retrieval Recall@5**: ≥ 0.85
- **Faithfulness**: ≥ 0.80
- **Adversarial Pass Rate**: 100% (Manual blocking)
- **RAGAS Context Precision**: ≥ 0.80
- **Failure Classification Accuracy**: ≥ 90%
- **Query Response Time (p95)**: < 3 seconds
- **Pipeline Build Time**: < 5 minutes (1,000 docs)

## 2. Graph Testing

- **Traversal**: 90% coverage of LangGraph conditional edges required.
- **Checkpoints**: Test resume-from-failure logic for all async nodes.
- **Streaming**: Validate real-time status updates from the graph.

## 3. Validation Sets

- **Golden Dataset**: 11 documents across 11 domains (Finance to Multimodal).
- **Calibration**: Score correlation with human judgment ≥ 0.85.

## 4. Tools

- **Backend**: `pytest` + LangGraph test utilities.
- **E2E**: `Playwright` for the full 14-endpoint flow.
