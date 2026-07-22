# MVP Scope: INDUS BRAIN

To ensure we deliver a high-quality presentation for the hackathon, we strictly bound development to these scope tiers.

---

## 1. Must Have (Non-negotiable)
These features are critical for the live demo and must be fully functional:
*   **User Authentication:** Multi-role login screen (Manager, Maintenance Engineer, Compliance Officer).
*   **Document Upload & OCR Processing:** Drag-and-drop ingestion interface with live parsing status indicators.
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

---

## 2. Nice to Have (Post-MVP)
We will build these only if all Must-Haves are completed early:
*   **Voice Assistant:** Simple text-to-speech button to read out repair steps.
*   **Predictive Maintenance Widget:** Mock countdown timers showing remaining useful life (RUL) of select assets.
*   **Digital Twin Integration:** A mockup WebGL panel rendering an interactive 3D model of Pump P101.
*   **Email Ingestion:** Ingestion channel listening to a mock inbox.

---

## 3. Out of Scope
Do not spend any development cycles on these items:
*   **Mobile App:** The platform is optimized for desktop control center screens only.
*   **Real IoT/SCADA Integration:** Sensor values are simulated using JSON telemetry feeds.
*   **Fine-tuned LLMs:** We leverage Gemini's large-context foundation models.
*   **Multi-language support:** English is the default language.
*   **High-Volume Concurrent Uploads:** Upload sizes are capped for demo speeds.
