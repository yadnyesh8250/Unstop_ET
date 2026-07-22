# Feature Evaluation Framework: INDUS BRAIN

To maintain absolute focus on AI intelligence and avoid standard CRUD features, every proposed module must be vetted using this scorecard.

---

## The Scorecard

| Evaluation Criteria | Max Score | Description |
| :--- | :--- | :--- |
| **1. AI-First Layer** | 2 points | Does this feature leverage reasoning (e.g. LLM/Graph) rather than simple database select/update queries? |
| **2. High Utility & Urgency** | 2 points | Does this solve a high-value industrial problem (downtime reduction, safety compliance)? |
| **3. Enterprise Credibility** | 2 points | Does it look like software a multi-billion dollar enterprise would run in their operations center? |
| **4. Judge Comprehension (20s)** | 2 points | Can a hackathon judge understand the benefit of this feature within 20 seconds of seeing it? |
| **5. Intelligence Optimization** | 2 points | Does this produce fresh organizational knowledge or trace new relationships? |
| **Total Score** | **10 points** | **Target minimum: 8 / 10** |

---

## Scoring Scale
*   **Score >= 8:** Approved for implementation.
*   **Score < 8:** **REJECTED.** Redesign the feature to emphasize automated reasoning, recommendations, or correlation before coding.

---

## Examples of Vetting

### Example A: "User Profile Management Form"
*   Is it AI-First? **0/2** (Just standard SQL CRUD).
*   Is it useful? **1/2** (Necessary for system, but not value-adding).
*   Is it enterprise-grade? **1/2**
*   Understand in 20s? **0/2** (Boring profile screen).
*   Improves Intelligence? **0/2**
*   *Total:* **2/10** ❌ **Do not build.** (Utilize seed users or pre-generated accounts instead).

### Example B: "Root Cause Investigation Command Widget"
*   Is it AI-First? **2/2** (Runs 5-Whys loop over Neo4j incident nodes).
*   Is it useful? **2/2** (Pinpoints seal anomalies).
*   Is it enterprise-grade? **2/2** (Includes compliance citation checks).
*   Understand in 20s? **2/2** (Interactive node tracing visualizer).
*   Improves Intelligence? **2/2** (Correlates logs to update maintenance standards).
*   *Total:* **10/10** ✅ **Approved for development.**
