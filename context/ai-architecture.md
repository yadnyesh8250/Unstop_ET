# AI Architecture Pipeline: INDUS BRAIN

Every user query, log ingestion, or report command triggers this dedicated intelligence workflow:

```mermaid
flowchart TD
    UserQuery[User Query / Upload] --> Intent[1. Intent Detection]
    Intent --> Planner[2. Planner Agent]
    
    subgraph Retrieval Stage
        Planner -->|Cypher Query| KG[3a. Neo4j Graph DB]
        Planner -->|Embedding Query| Vec[3b. Qdrant Vector DB]
    end
    
    KG & Vec --> ContextMix[4. Context Assembly & Graph Substructure]
    ContextMix --> Reasoner[5. Gemini Reasoner]
    Reasoner --> Verifier[6. Verifier Agent]
    Verifier --> RespGen[7. Response & Structured JSON Generator]
    RespGen --> Citation[8. Citation Builder]
    Citation --> UI[9. UI Widget Render]
```

---

## Pipeline Execution Stages

### 1. Intent Detection
*   **Action:** Analyzes incoming text to identify user objective (e.g. diagnostic, lookup, compliance check).
*   **Output:** Target intent metadata tag (e.g., `INTENT: RCA`).

### 2. Planner Agent
*   **Action:** Generates a dual-retrieval plan. It constructs the Cypher graph query path and the semantic vector search parameters.

### 3. Dual-Retrieval (KG + Vector)
*   **Neo4j:** Traverses adjacent nodes (e.g., finding identical manufacturer parts or recent maintenance logs on the target asset).
*   **Qdrant:** Searches the semantic vector index to fetch exact paragraph text chunks (SOP instructions, manual boundaries).

### 4. Context Assembly
*   **Action:** Merges vector text snippets with graph relationship structures.

### 5. Gemini Reasoner
*   **Action:** Processes the mixed context to answer the user query or diagnose the anomaly.

### 6. Verifier Agent
*   **Action:** Audits the generated output against the raw retrieved facts. If the reasoner has made assumptions not present in the facts, the Verifier rolls back the response and enforces grounding.

### 7. Response & Structured JSON Generator
*   **Action:** Formats output into JSON objects containing: text output, confidence score, node visualization coordinates, and citation blocks.

### 8. Citation Builder
*   **Action:** Resolves chunk references back to the original documents in MySQL, generating clickable document links.

### 9. UI Widget Render
*   **Action:** Displays the response alongside the highlighted document page and the interactive relationship graph canvas.
