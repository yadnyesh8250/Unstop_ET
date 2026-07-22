# Feature Registry: INDUS BRAIN

This registry is the single source of truth tracking feature implementations. Do not begin coding a feature that is not cataloged here.

---

| Feature ID | Name | Priority | Status | Dependencies | Demo? | Description |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **IB-001** | User Auth & Roles | Critical | Completed | None | Yes | Login screen separating Manager, Engineer, and Auditor profiles. |
| **IB-002** | File Ingestion & OCR | Critical | Completed | None | Yes | Backend upload endpoints + drag-and-drop parsing screen. |
| **IB-003** | Qdrant Vector Indexer | Critical | Pending | IB-002 | Yes | Segment text chunks and upload embeddings to Qdrant. |
| **IB-004** | Neo4j Graph Indexer | Critical | Pending | IB-002 | Yes | Extract entities/edges from chunks and save to Neo4j. |
| **IB-005** | Graph RAG Reasoner | Critical | Pending | IB-003, IB-004 | Yes | Core query service linking vector context with graph sub-structures. |
| **IB-006** | Graph Visualizer | High | Pending | IB-004 | Yes | Client-side visual representation of adjacent graph nodes. |
| **IB-007** | AI Workspace Shell | High | Pending | IB-005 | Yes | Left-pane chat layout + right-pane split document visualizer. |
| **IB-008** | Maintenance Agent | High | Pending | IB-005 | Yes | Action checklist generator mapping required tools and SOP targets. |
| **IB-009** | Compliance Auditor | High | Pending | IB-005 | Yes | Rules auditor identifying EHS violations and LOTO requirements. |
| **IB-010** | RCA 5-Whys Engine | High | Pending | IB-005 | Yes | Diagnostic workspace performing iterative failure correlation. |
| **IB-011** | Report Generator | Medium | Pending | IB-008, IB-010 | Yes | One-click PDF compiler exporting investigation reports. |
| **IB-012** | Executive Risk Board | Medium | Pending | IB-001, IB-009 | Yes | High-density widgets showing ingestion volume, error alerts. |
