# Development Roadmap: INDUS BRAIN

```mermaid
gantt
    title Development Phases
    dateFormat  YYYY-MM-DD
    section Phase 1: Setup
    Context & Schema Setup :active, 2026-07-22, 1d
    section Phase 2: Backend
    Express & Database Setup : 2026-07-23, 2d
    Auth & User Management : 2026-07-25, 1d
    section Phase 3: Pipeline
    Knowledge Extraction Engine : 2026-07-26, 2d
    Graph Reasoning Pipeline : 2026-07-28, 2d
    section Phase 4: Frontend
    UI Layout & Design System : 2026-07-30, 2d
    Knowledge Graph Viewer : 2026-08-01, 2d
    section Phase 5: Features
    AI Assistants Panel : 2026-08-03, 3d
    Polish & Integration : 2026-08-06, 2d
```

---

## Phase Details

### Phase 1: Foundational Setup & Architecture Definition (Current)
*   **Deliverables:** Context files (`mission.md`, `vision.md`, etc.), project file structure, database environment verification (`.env` file).

### Phase 2: Backend Core & MySQL Integration
*   **Deliverables:** Express server creation, JWT authentication, MySQL migrations for knowledge graph tables, database connection pooling.

### Phase 3: Knowledge Extraction & Ingestion Pipeline
*   **Deliverables:** Mock chunking parser, LLM entity/relation extraction schemas, SQL inserts to populate `kb_nodes`, `kb_edges`, and `kb_chunks`.

### Phase 4: Front-End Core & Visualizer
*   **Deliverables:** Vite + React structure, CSS variables definitions, responsive grid split-pane, interactive Vis.js/canvas-based Graph Visualizer.

### Phase 5: Multi-Assistant AI Panels
*   **Deliverables:** Specialized prompts for:
    *   **Root Cause Analysis:** Diagnostic flow widget.
    *   **Compliance Auditor:** Visual warnings and citations pane.
    *   **Maintenance Assistant:** Standard steps generator + checklist UI.

### Phase 6: E2E Verification & Refinement
*   **Deliverables:** User walkthrough, styling refinements, optimization of graph rendering, zero-hallucination validation.
