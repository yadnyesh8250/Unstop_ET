# Testing Strategy: INDUS BRAIN

To ensure reliability during the hackathon demo, we implement structured validation tests across all layers.

---

## 1. AI Grounding & Response Validation
*   **Verification Agent Auditing:** Set up a test script that feeds standard queries alongside fake contexts. The AI must reject answering when evidence is missing.
*   **Zero-Hallucination Assertions:** Ensure all reasoning prompts run at `temperature: 0.0`.
*   **Citation Match Checks:** Validate that all citations emitted by the reasoner map to real, existing chunk records in the database.

---

## 2. Ingestion & Retrieval Verification
*   **OCR Text Integrity:** Verify that mock OCR pipelines extract technical metrics (numbers, models) without character distortions.
*   **Qdrant Search Scoring:** Assert that semantic queries return relevant vectors above a cosine similarity threshold of `0.70`.
*   **Neo4j Graph Traversals:** Run CYPHER integration queries to assert that creating an `Incident` node links it to its corresponding `Asset` node without orphan records.

---

## 3. Core System & Security Testing
*   **Authentication & Access Logs:** Verify that engineers can only access maintenance guides while compliance officers can access audits.
*   **JWT Integrity:** Assert that expired access tokens are rejected, forcing session refreshes.
*   **API Response Payloads:** Check that JSON payloads match our standardized API wrappers:
    ```json
    {
      "success": true,
      "data": {},
      "message": "..."
    }
    ```

---

## 4. Agent Orchestration Validation
*   **Intent Dispatcher Test:** Feed 10 queries (5 maintenance, 3 compliance, 2 RCA) to the dispatcher and verify that the correct agent is routed to 100% of the time.
*   **RCA 5-Whys Logic test:** Input a mock incident log and verify that the RCA Agent outputs exactly 5 logically connected steps explaining the physical breakdown trajectory.
