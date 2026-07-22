# Architecture: INDUS BRAIN

## The AI-First Paradigm
In INDUS BRAIN, AI is not a feature, tab, or module. It is the central engine of the application. Everything else—databases, UI components, file storage, and authentication—exists solely to feed and support the AI Reasoning Layer.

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

---

## Intelligence Pipeline
Data flows into the system and is transformed from raw files into structured organization intelligence:

```mermaid
flowchart LR
    A[Raw Docs: PDF, CAD, SOPs] -->|OCR & Parser| B[Text & Structure Extraction]
    B -->|Chunking Engine| C[Semantic Paragraph Chunks]
    C -->|Vector Generation| D[Qdrant Embeddings Index]
    B & C -->|Entity & Relation Extraction| E[Neo4j Node-Edge Relationships]
    
    D & E -->|Graph RAG Querying| F[AI Reasoner]
    F -->|Citations & Recommendations| G[UI Components]
```

### Storage and Reasoning Separation
*   **MySQL:** Stores relational operational data (Users, Authentication, Organizations, File upload history, Roles, User Metadata).
*   **Qdrant:** Houses high-dimensional dense vector embeddings of text chunks for semantic similarity lookup.
*   **Neo4j:** Stores the plant's knowledge graph (nodes like `Asset`, `SOP`, `Incident`, `ComplianceRule`; and edges like `MAINTAINED_BY`, `REGULATED_BY`, `EXPERIENCED`). This database enables relationship traversal for root cause reasoning.
*   **Redis:** Retains transient state, cached semantic lookups, and short-term agent memory.
