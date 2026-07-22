# Tech Stack: INDUS BRAIN

## Frontend Tier
*   **Core:** React + Vite (Optimized Single Page Application framework).
*   **Styling:** Vanilla CSS (Standardized layout grids and dark industrial styling tokens).
*   **Iconography:** `lucide-react` (Enterprise-grade UI icons).
*   **Graph Rendering:** D3.js or Vis.js (Visual rendering of Neo4j subgraphs in the client interface).

---

## Backend & Middleware Tier
*   **Runtime & Server:** Node.js + Express.
*   **Authentication:** JWT (Access & Refresh tokens).
*   **Cache & Short-Term Memory:** Redis (State caching, user session caching, and agent temporary memory).

---

## Database Tier
*   **Relational Storage (MySQL):** Core user records, permissions, organizations, file upload logs, and audit logs.
*   **Vector Search Engine (Qdrant):** Storing and querying high-dimensional embeddings for semantic search retrieval.
*   **Graph Database (Neo4j):** Storing knowledge graph nodes (`Asset`, `SOP`, `Document`, etc.) and executing complex CYPHER relationship queries.

---

## AI & Reasoning SDKs
*   **Primary LLM Model:** Google Gemini 1.5 Pro / 2.0 Flash (via the `@google/genai` SDK for low-latency reasoning, structured outputs, and large context windows).
*   **Embedding Model:** Vertex AI / Gemini Embedding Models (to index chunks in Qdrant).
