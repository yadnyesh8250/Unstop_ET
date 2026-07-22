# ADR 002: Selection of Qdrant as the Vector Database

## Status
Approved

## Context
Semantic search over thousands of document chunks requires a dedicated vector indexing engine capable of fast cosine similarity lookups and metadata filtering.

## Decision
We chose **Qdrant** as our vector search database.

## Consequences
*   **Pros:**
    *   *High Performance:* Fast index builds and search speeds written in Rust.
    *   *Payload Filtering:* Ability to filter semantic matches directly by `document_id` or `asset_id` metadata.
    *   *Developer Experience:* Clean REST and gRPC client interfaces.
*   **Cons:**
    *   Adds another database instance to the infrastructure stack.
