# ADR 001: Selection of Google Gemini for AI Reasoning

## Status
Approved

## Context
For an industrial enterprise, reasoning must handle long SOP manuals, drawings, and logs without hallucinating. We require an LLM that supports large context windows, low latency, structured JSON outputs, and strong reasoning capabilities.

## Decision
We chose **Google Gemini (1.5 Pro / 2.0 Flash)** as the primary reasoning engine, using the official `@google/genai` SDK.

## Consequences
*   **Pros:**
    *   *Massive Context Window:* Up to 2 million tokens, allowing ingestion of entire SOP books and engineering specs.
    *   *Structured Outputs:* Native support for JSON Schema matching, securing API integration reliability.
    *   *Fast Inference:* Flash models offer sub-second intent classification.
*   **Cons:**
    *   Requires active API access and internet connection.
