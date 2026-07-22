# Agent Design: INDUS BRAIN

INDUS BRAIN models its AI reasoning layer around 7 autonomous "digital employees." Each agent possesses specific capabilities, memory profiles, toolsets, inputs, and outputs.

---

## 1. Document Intelligence Agent
*   **Responsibilities:** Parses newly uploaded files, runs OCR, sections text, and generates semantic chunks.
*   **Tools:** OCR Engine, PDF Layout Parser, Semantic Chunking Utility.
*   **Inputs:** Raw files (PDF, TIFF, CAD diagrams, emails).
*   **Outputs:** Structured raw JSON containing text nodes, coordinates, tables, and file metadata.
*   **Memory:** Context-free. Process-scoped.

---

## 2. Knowledge Graph Agent
*   **Responsibilities:** Extracts entities and relationships from chunk outputs and executes Cypher mutations to ingest them into Neo4j and generate vectors for Qdrant.
*   **Tools:** LLM Entity Extractor, Neo4j Schema Mapper, Qdrant Embedding Generator.
*   **Inputs:** Chunks and document sections.
*   **Outputs:** Cypher write queries (node-edge creation) and Qdrant database payload commands.
*   **Memory:** Local graph schema context.

---

## 3. Maintenance Agent
*   **Responsibilities:** Resolves mechanical/troubleshooting inquiries, generates checklist steps, and identifies required tools/safety gear.
*   **Tools:** Graph RAG (traversing `Asset -> REPAIRED_USING -> SOP`).
*   **Inputs:** Maintenance requests, symptoms of asset failure.
*   **Outputs:** Step-by-step repair manuals, parts lists, and active SOP validation steps.
*   **Memory:** Historical maintenance log context + active session.

---

## 4. Compliance Agent
*   **Responsibilities:** Evaluates procedures and maintenance actions against industrial standards (OSHA, ISO, EPA).
*   **Tools:** Graph Traversal (traversing `Asset/SOP -> REGULATED_BY -> ComplianceRule`).
*   **Inputs:** Target asset configuration or draft SOP content.
*   **Outputs:** Audit scorecard (compliance status, severe risks, lock-out-tag-out validation).
*   **Memory:** Active compliance standards template index.

---

## 5. Root Cause Analysis (RCA) Agent
*   **Responsibilities:** Investigates asset breakdowns. Executes 5-Whys reasoning by traversing the incident history.
*   **Tools:** Incident correlation engine, 5-Whys analyzer.
*   **Inputs:** Active incident report.
*   **Outputs:** Ishikawa/Fishbone reasoning, breakdown chronology, and corrective action recommendations.
*   **Memory:** Past incident records + asset failure profiles.

---

## 6. Report Generator Agent
*   **Responsibilities:** Compiles complex technical audits and incident reviews into formatted PDFs/Markdown.
*   **Tools:** PDF export utility, Markdown templates.
*   **Inputs:** Findings from the RCA, Maintenance, and Compliance agents.
*   **Outputs:** Formatted, enterprise-grade engineering reports.
*   **Memory:** Compilation session.

---

## 7. Executive Summary Agent
*   **Responsibilities:** Formulates high-level insights, plant metrics summaries, and operational risk metrics for C-level operators.
*   **Tools:** Summarizer module, dashboard telemetry builder.
*   **Inputs:** Multi-agent outputs, active database records.
*   **Outputs:** Plain-English executives overview, operational confidence scores.
*   **Memory:** Historical management reports.
