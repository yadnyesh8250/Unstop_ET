# PROJECT BIBLE: INDUS BRAIN

> **"Read PROJECT_BIBLE.md first and ensure your implementation remains consistent with it."**
> This file is the absolute single source of truth for INDUS BRAIN. Every feature, database modification, and UI layout must conform to the specifications and rules in this document to prevent context drift and ensure a unified enterprise AI design.

---

## Table of Contents
1. [Mission & Vision](#1-mission--vision)
2. [Product Principles](#2-product-principles)
3. [MVP Scope Boundaries](#3-mvp-scope-boundaries)
4. [AI & System Architecture](#4-ai--system-architecture)
5. [Tech Stack](#5-tech-stack)
6. [Database Design](#6-database-design)
7. [Agent Cluster Definitions](#7-agent-cluster-definitions)
8. [Feature Registry](#8-feature-registry)
9. [Prompt Library](#9-prompt-library)
10. [Testing Strategy](#10-testing-strategy)
11. [Success Metrics](#11-success-metrics)
12. [UI Guidelines](#12-ui-guidelines)
13. [Roadmaps & Future Vision](#13-roadmaps--future-vision)
14. [AntiGravity Development Rules](#14-antigravity-development-rules)
15. [Demo Story & Dataset](#15-demo-story--dataset)
16. [Architecture Decision Records (ADR)](#16-architecture-decision-records-adr)

---

## 1. Mission & Vision

### Core Identity
INDUS BRAIN is an **AI-powered Industrial Knowledge Intelligence Platform**. It is **not** a document management system, folder explorer, or generic PDF chat wrapper. It functions as an autonomous **AI Engineer / AI Maintenance Expert / AI Compliance Officer** that understands an organization's deep technical heritage, compliance mandates, maintenance archives, and engineering drawings.

### Core Philosophy
Every feature must answer one critical question:
> **"Does this make the organization smarter?"**
If the answer is no, it should not exist.

### Target Personas
*   **Maintenance Engineers:** Rapid access to troubleshooting guides, repair histories, and manual sections during machine breakdowns.
*   **Plant Managers:** Global visibility into systemic asset anomalies, compliance metrics, and operational bottlenecks.
*   **Compliance & Safety Officers:** Auditing plant workflows against environmental, safety, and health guidelines.
*   **Operations & Quality Engineers:** Auditing shift logs, verifying SOP adherence, and analyzing root causes.

---

## 2. Product Principles

*   **Absolute Grounding:** Zero tolerance for hallucinations. If information cannot be found in the ingested source material, the system must state: *"Evidence unavailable in the provided documentation."*
*   **Traceable Citations:** Every response must display clean references back to original files (e.g. `[SOP-401, Page 12, Section 3.2]`).
*   **Confidence Score:** Every recommendation must be accompanied by an algorithmic confidence score (0-100%) indicating matching accuracy (Direct Match vs. Graph Inference vs. Weak Context).
*   **Verification Loop:** A secondary Verifier agent audits all LLM outputs against the retrieved context source blocks before rendering them in the UI.

---

## 3. MVP Scope Boundaries

To prevent feature creep, development is strictly bounded to these tiers:

### Must Have (Non-negotiable)
*   **User Authentication:** Multi-role login screen (Manager, Maintenance Engineer, Compliance Officer).
*   **Document Upload & OCR Processing:** Ingestion interface with live parsing status indicators.
*   **Graph RAG Retriever:** Blended Qdrant vector semantic search and Neo4j CYPHER relationship query traversal.
*   **Explainable RAG with Citations:** Answers mapped back to document sections with clickable highlight links.
*   **Interactive Knowledge Graph:** Canvas visualizing Neo4j entity nodes (Assets, Incidents, SOPs) and their active connections.
*   **AI Assistants Workspace:**
    *   *Industrial AI Assistant:* General technical Q&A and documentation lookup.
    *   *Maintenance Agent:* Step-by-step repair procedural checklists and material lists.
    *   *Compliance Agent:* LOTO auditing, regulatory alerts, and standard safety citations.
    *   *Root Cause Analysis (RCA) Agent:* 5-Whys loop investigation panel linking assets to historical events.
*   **Executive Dashboard:** High-level overview showing plant risk indicators and AI ingestion metrics.
*   **Structured Demo Scenario:** The preset Pump P101 seal leak incident flow.

### Nice to Have
*   **Voice Assistant:** Simple text-to-speech button to read out repair steps.
*   **Predictive Maintenance Widget:** Mock countdown timers showing remaining useful life (RUL) of select assets.
*   **Digital Twin Integration:** A mockup WebGL panel rendering an interactive 3D model of Pump P101.

### Out of Scope
*   **Mobile App:** The platform is optimized for desktop control center screens only.
*   **Real IoT/SCADA Integration:** Sensor values are simulated using JSON telemetry feeds.
*   **Fine-tuned LLMs:** We leverage Gemini's large-context foundation models.

---

## 4. AI & System Architecture

### The Central AI Layer
The system is built on an **AI-first architecture**. The AI Layer sits directly at the center, receiving inputs from the UI and orchestrating database transactions. Databases, security protocols, and file loaders exist solely to serve the intelligence engine.

```mermaid
graph TD
    UI[Frontend User Interface] -->|Queries / Directives| AI[AI Layer: Planner & Orchestrator]
    
    subgraph AI Layer
        AI --> Intent[Intent Detection]
        AI --> Agents[Specialized Agent Cluster]
        AI --> Reasoning[Graph RAG Reasoner]
    end

    subgraph Data & Storage Infrastructure
        Reasoning -->|Cache & Session Memory| Redis[Redis Cache]
        Reasoning -->|Vector Search| Qdrant[Qdrant Vector DB]
        Reasoning -->|Relational Graph Query| Neo4j[Neo4j Graph DB]
        Reasoning -->|Users, Auth, File Metadata| MySQL[MySQL RDBMS]
    end
```

### The Query Processing Pipeline
Every user request or document ingestion follows this strict sequential path:
1.  **Intent Detection:** Analyzes the prompt to categorize target tasks (RCA, Procedure Lookup, Safety Audit).
2.  **Planner Agent:** Construct the lookup plan, drafting a Cypher graph query and a vector semantic search.
3.  **Dual-Retrieval (Graph + Vector):**
    *   *Neo4j Graph:* Traverses relationships of the active entities (e.g., finding incidents related to a valve model).
    *   *Qdrant Vector:* Performs similarity searches to extract raw paragraphs and SOP instructions.
4.  **Context Assembly:** Synthesizes semantic paragraphs with graph relationship nodes.
5.  **Gemini Reasoner:** Generates the technical diagnosis or guide using Gemini models.
6.  **Verifier Agent:** Inspects output for hallucinated facts, rolling back or correcting discrepancies.
7.  **Response & Citation Builder:** Combines text, confidence scores, citation maps, and graph nodes into structured JSON.
8.  **UI Widget Render:** Displays text, citation links, and visual graph elements.

---

## 5. Tech Stack

*   **Frontend:** React + Vite, styled using **Vanilla CSS**, with `lucide-react` icons.
*   **Backend:** Node.js + Express.
*   **Authentication:** JWT (JSON Web Tokens) with a short-lived access token and long-term refresh token.
*   **Caching & Session Storage:** Redis.
*   **Primary Relational Database:** MySQL (User schemas, auth records, files metadata).
*   **Vector Database:** Qdrant (Text chunk embeddings index).
*   **Graph Database:** Neo4j (Entities and high-traversal relationships).
*   **Reasoning Engine:** Google Gemini (using the `@google/genai` SDK).

---

## 6. Database Design

### Relational Database (MySQL)
Stores transactional records and system metadata.

```sql
CREATE TABLE users (
    id VARCHAR(36) PRIMARY KEY,
    username VARCHAR(100) NOT NULL,
    email VARCHAR(255) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    role ENUM('admin', 'engineer', 'manager', 'compliance') DEFAULT 'engineer',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE sessions (
    id VARCHAR(36) PRIMARY KEY,
    user_id VARCHAR(36) NOT NULL,
    refresh_token VARCHAR(512) NOT NULL,
    expires_at TIMESTAMP NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

CREATE TABLE file_metadata (
    id VARCHAR(36) PRIMARY KEY,
    filename VARCHAR(255) NOT NULL,
    mime_type VARCHAR(100) NOT NULL,
    size_bytes INT NOT NULL,
    s3_path VARCHAR(512) NOT NULL,
    uploaded_by VARCHAR(36),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (uploaded_by) REFERENCES users(id) ON DELETE SET NULL
);
```

### Knowledge Graph Database (Neo4j)
Handles relational reasoning.

*   **Nodes:**
    *   `(:Document {id, name, type, url})`
    *   `(:Chunk {id, content, page_number, vector_id})`
    *   `(:Asset {id, name, model, location, installation_date})`
    *   `(:Incident {id, date, description, severity, downtime_hours})`
    *   `(:ComplianceRule {id, standard_name, clause_number, regulation_type})`
*   **Relationships:**
    *   `(:Document)-[:HAS_CHUNK]->(:Chunk)`
    *   `(:Document)-[:MENTIONS]->(:Asset)`
    *   `(:Chunk)-[:REFERENCES_COMPLIANCE]->(:ComplianceRule)`
    *   `(:Incident)-[:OCCURRED_ON]->(:Asset)`
    *   `(:Asset)-[:MAINTAINED_BY]->(:User)`
    *   `(:Asset)-[:REGULATED_BY]->(:ComplianceRule)`
    *   `(:Asset)-[:REPAIRED_USING]->(:Document)`

---

## 7. Agent Cluster Definitions

1.  **Document Intelligence Agent:** Ingests raw files, executes OCR, segments files, and produces raw JSON chunks.
2.  **Knowledge Graph Agent:** Performs entity-relation extraction on raw chunks, writing nodes and edges to Neo4j, and seeding Qdrant.
3.  **Maintenance Agent:** Generates procedures, asset troubleshooting guides, and tool/parts requirements. Traverses `Asset -> REPAIRED_USING -> SOP`.
4.  **Compliance Agent:** Audits active SOPs or maintenance logs against `ComplianceRule` nodes (ISO/OSHA), flagging safety gaps.
5.  **Root Cause Analysis (RCA) Agent:** Executes 5-Whys logic across historical `Incident` and `Asset` node chains to pinpoint failure patterns.
6.  **Report Generator Agent:** Assembles RCA and audit outputs into formatted PDFs.
7.  **Executive Summary Agent:** Summarizes operational logs and calculates confidence metrics for management dashboards.

---

## 8. Feature Registry

The registry maps status and dependency chains:

| Feature ID | Name | Priority | Status | Dependencies | Demo? | Description |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **IB-001** | User Auth & Roles | Critical | Completed | None | Yes | Login screen separating Manager, Engineer, and Auditor profiles. |
| **IB-002** | File Ingestion & OCR | Critical | Completed | None | Yes | Backend upload endpoints + drag-and-drop parsing screen. |
| **IB-003** | Qdrant Vector Indexer | Critical | Pending | IB-002 | Yes | Segment text chunks and upload embeddings to Qdrant. |
| **IB-004** | Neo4j Graph Indexer | Critical | Pending | IB-002 | Yes | Extract entities/edges from chunks and save to Neo4j. |
| **IB-005** | Graph RAG Reasoner | Critical | Pending | IB-003, IB-004 | Yes | Core query service linking vector context with graph structures. |
| **IB-006** | Graph Visualizer | High | Pending | IB-004 | Yes | Client-side visual representation of adjacent graph nodes. |
| **IB-007** | AI Workspace Shell | High | Pending | IB-005 | Yes | Left-pane chat layout + right-pane split document visualizer. |
| **IB-008** | Maintenance Agent | High | Pending | IB-005 | Yes | Action checklist generator mapping required tools and SOP targets. |
| **IB-009** | Compliance Auditor | High | Pending | IB-005 | Yes | Rules auditor identifying EHS violations and LOTO requirements. |
| **IB-010** | RCA 5-Whys Engine | High | Pending | IB-005 | Yes | Diagnostic workspace performing iterative failure correlation. |
| **IB-011** | Report Generator | Medium | Pending | IB-008, IB-010 | Yes | One-click PDF compiler exporting investigation reports. |
| **IB-012** | Executive Risk Board | Medium | Pending | IB-001, IB-009 | Yes | High-density widgets showing ingestion volume, error alerts. |

---

## 9. Prompt Library

These standardized prompt skeletons guide development and reasoning consistency:

### Backend Implementation template
```text
Read PROJECT_BIBLE.md first.
Follow every architectural rule.
Do not create placeholder code.
Do not simplify the AI pipeline.
Implement only Feature [Feature_ID].
Ensure all database transactions (MySQL, Neo4j, Qdrant) handle rollbacks cleanly.
Update documentation. Run validation scripts. Suggest improvements.
```

### Frontend Implementation template
```text
Read PROJECT_BIBLE.md.
Build only the specified screen / UI widget.
Use the design system tokens defined in UI guidelines (Obsidian background, safety amber highlights).
No lorem ipsum or dummy text. No empty dashboards or placeholder metrics.
Every widget must represent meaningful enterprise data.
```

### AI Graph RAG Prompt Template
```text
You are the central Reasoner Agent for INDUS BRAIN.
Answer the user's technical query based strictly on the provided context.
Context contains:
- Text Chunks (from Qdrant)
- Relational Node Connections (from Neo4j)

Rules:
1. Ground every statement in the provided context.
2. Do not assume or extrapolate parameters.
3. If the context does not contain sufficient details to answer, output:
   "Evidence unavailable in the provided documentation."
4. Every fact must be followed by a citation token referencing its source chunk, formatted as [Document Name, Page #, Section #].
5. Compute a confidence score (0-100%) based on matching:
   - 90-100%: Direct SOP/manual quote.
   - 70-89%: Relational inference (e.g. part connection).
   - <70%: Weak context.
```

---

## 10. Testing Strategy

*   **AI Grounding Tests:** System prompt grounding assertions with validation scripts ensuring zero hallucinations.
*   **Vector Search Tests:** Core Qdrant checks verifying threshold correctness (`cosine similarity > 0.70`).
*   **Graph Relationships validation:** CYPHER schema assertions ensuring that orphaned nodes are not created.
*   **Role-Based Security Checks:** Verified endpoint checks validating authentication scopes and JWT tokens.
*   **Orchestration Tests:** Agent intent classifier verification mapping input prompts to targeted expert agents.

---

## 11. Success Metrics

*   **Document Ingestion Latency:** < 10 seconds.
*   **AI Reasoner Output Speed:** < 5 seconds.
*   **Citation Grounding:** 100% (zero claims without source citations).
*   **Hallucination Rate:** Zero (0 claims unsupported by text chunks).
*   **Demo Length:** 5 to 7 minutes.
*   **Onboarding Time:** < 2 minutes.

---

## 12. UI Guidelines

*   **Industrial Aesthetics:** Sleek, high-density dark mode.
    *   *Base Background:* `#0b0f19` (Obsidian Blue)
    *   *Cards / Surface:* `#161f30` (Steel Slate)
    *   *Accents:* `#3b82f6` (Enterprise Blue), `#f59e0b` (Safety Amber)
*   **Information Density:** Avoid sparse dashboards. Provide visual node graphs, interactive PDF viewer panes with highlighted citations, and telemetry lists.
*   **State-of-the-Art Visuals:** Use subtle glow borders on critical warning elements, pulse animations on active failure nodes, and smooth zooming graph canvases.

---

## 13. Roadmaps & Future Vision

### Short-Term (Hackathon Phase)
*   *Phase 1:* Environment & Context Initialization (Current).
*   *Phase 2:* Express Server, JWT Authentication, and MySQL schema deployment.
*   *Phase 3:* Simulated ingestion engine populating Qdrant and Neo4j.
*   *Phase 4:* Vite + React UI shell with interactive Graph visualizer and split citation panels.
*   *Phase 5:* Specific agent modules integration (RCA, Maintenance, Compliance).
*   *Phase 6:* Walkthrough, fine-tuning styling, and validation.

### Long-Term (Post-Hackathon Roadmap)
*   *Phase 2 (IoT Integration):* Connecting live SCADA sensor feeds (temperature, vibrations) to trigger proactive investigations.
*   *Phase 3 (Predictive Analytics):* Training regression models to determine component remaining useful life (RUL).
*   *Phase 4 (WebGL Digital Twin):* Interactive 3D Three.js CAD viewer mapping Neo4j entities onto physical components.
*   *Phase 5 (Voice AI):* Hands-free speech agent for engineers servicing assets in the field.
*   *Phase 6 (Autonomous Actions):* Safe agent control loops (e.g. shutting down an intake valve upon safety failure detection).

---

## 14. AntiGravity Development Rules

1.  **Never build generic CRUD tables:** All data (assets, logs, files) must be displayed inside active AI reasoning tools or recommendation widgets.
2.  **No dummy charts or empty dashboards:** Every chart must represent a live metrics calculation (e.g., active safety deviations, ingestion queue volume, or agent confidence logs).
3.  **Ensure AI is exposed on every view:** Every page must contain a conversational prompt, reasoning tree, or autonomous agent interface.
4.  **Enforce system grounding:** Prompt systems must enforce zero-hallucination and require citations.

---

## 15. Demo Story & Dataset

### 30-Second Opening Hook
*   **Visual:** Obsidian screen, pulsing warning amber: `[Critical Failure: Water Feed Pump P101 - Plant 3]`.
*   **Pitch:** *"We aren't showing you a folder explorer or a chat widget. We are looking at the digital brain of a manufacturing plant. Ten seconds ago, Pump P-101 failed. Instead of hunting through 15 years of PDFs or calling retired technicians, the plant manager clicks one button to generate an instant Root Cause Analysis."*

### Demo Sequence
1.  **Upload shift log:** *"Pump P101 grinding loud, seal leak, temperature spiking."*
2.  **Ingestion:** Real-time visual feedback showing text chunks mapping to Neo4j nodes.
3.  **Graph Reasoning:** Operator opens Graph View. Interactive canvas highlights: `Pump P101 -> Maintenance incident (Bob, 2024) -> SOP-41`.
4.  **RCA Generation:** AI points out that Technician Bob fixed a similar leak using SOP-41, but that SOP-41 has a torque specification of 45 Nm instead of the updated 60 Nm specification for high-temperature pumps.
5.  **Compliance Audit:** Shows OSHA Lock-Out-Tag-Out safety rules `[OSHA Standard 1910.147]` with compliance alerts.
6.  **PDF Technical Export:** Clean report generation for operations management.
7.  **Closing:** *"The AI reasoned across 15 years of logs, manuals, and compliance regulations to isolate the root cause in 20 seconds. This is INDUS BRAIN."*

### Demo Files List
*   **[pump_manual.txt](file:///Users/yadnyesh8250/Desktop/unstop_ET/demo/pump_manual.txt):** Specifications and torque levels.
*   **[inspection_report.txt](file:///Users/yadnyesh8250/Desktop/unstop_ET/demo/inspection_report.txt):** Safety and layout inspection audits.
*   **[maintenance_log.txt](file:///Users/yadnyesh8250/Desktop/unstop_ET/demo/maintenance_log.txt):** Historical log containing Bob's seal repair.
*   **[incident_report.txt](file:///Users/yadnyesh8250/Desktop/unstop_ET/demo/incident_report.txt):** Current failure incident context details.
*   **[sop_hot_work.txt](file:///Users/yadnyesh8250/Desktop/unstop_ET/demo/sop_hot_work.txt):** EHS LOTO compliance SOP.

---

## 16. Architecture Decision Records (ADR)

*   **[ADR-001 (Google Gemini)](file:///Users/yadnyesh8250/Desktop/unstop_ET/adr/001-gemini.md):** Large context and structured output support.
*   **[ADR-002 (Qdrant)](file:///Users/yadnyesh8250/Desktop/unstop_ET/adr/002-qdrant.md):** Cosine vector search and metadata filters.
*   **[ADR-003 (Neo4j)](file:///Users/yadnyesh8250/Desktop/unstop_ET/adr/003-neo4j.md):** Relational Knowledge Graph modeling.
*   **[ADR-004 (Graph RAG)](file:///Users/yadnyesh8250/Desktop/unstop_ET/adr/004-rag.md):** Hybrid reasoning joining semantic search and structural graph traversal.
