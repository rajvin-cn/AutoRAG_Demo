# 🛡️ AutoRAG ARCHITECT: 9-AGENT LOOP 🛡️

## 🚀 v2.4 ENGINEERING SYSTEM 🚀

---

# AutoRAG Engineering Provenance

**Project Leads**: Mahesh Kumar, Bhavesh Patel
**Project Mentor**: Vikas Kumar
**Project Guide**: Sudhanshu Kumar, Euron Consulting
**Status**: v2.4 SOT Aligned | **Updated**: 16-May-2026 17:01 (IST)

---

# Create Configurator Agent Skill

## Purpose

Build the entry-point node that translates user requirements into a system configuration.

## The 5 Core Questions

1. **Domain**: (Legal/Medical/General) -> Sets `scoring_profile`.
2. **End Users**: (Expert/Consumer) -> Sets `answer_style`.
3. **Primary Concern**: (Faithfulness/Speed/Cost) -> Sets `scoring_weights`.
4. **Improvement Mode**: (Auto/HITL) -> Sets `approval_mode`.
5. **Deployment Target**: (Local/Cloud) -> Sets `inference_mode`.

## Output

A validated YAML file stored in the `pipelines` table.

## Anti-Patterns

- **Invalid YAML**: Generating configurations that fail Pydantic validation.
- **Vague Prompts**: Not providing enough instructions for the `system_prompt_template`.
