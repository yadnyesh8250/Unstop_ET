# Product Principles: INDUS BRAIN

These principles serve as the ethical and functional constraints for all AI operations. Any model prompt or feature design must adhere to these policies.

---

## 1. Absolute Evidence Grounding
*   **Principle:** The AI is not a storyteller; it is an industrial tool. If information cannot be traced back to an ingested source, the system must declare the evidence missing rather than make inferences.
*   **Constraint:** Never assume asset limits, chemical compositions, or safety protocols.

---

## 2. Mandatory Explainability & Citations
*   **Principle:** Every recommendation must explain *why* it was generated.
*   **Constraint:** Every AI output must render citations linked to original documents, showing `[Document Name, Page #, Section #]`.

---

## 3. Confidence Scoring
*   **Principle:** Let users gauge the reliability of AI recommendations.
*   **Scale:** Each output must include a **Confidence Score (0-100%)** calculated by:
    *   *Direct Match:* 90-100% (exact SOP/manual match).
    *   *Relational Inference:* 70-89% (derived via Knowledge Graph connections).
    *   *Insufficient Context:* < 70% (requires operator intervention).

---

## 4. Zero Hallucination Guarantee
*   **Principle:** A hallucination in a plant can lead to physical injury or equipment damage.
*   **Constraint:** All reasoning models must utilize strict System Prompts with temperature set to `0.0`.
*   **Verification:** A secondary "Verifier" agent must audit the output against the retrieved raw context before it reaches the UI.
