# Database Design: INDUS BRAIN

INDUS BRAIN employs a dual-database design, splitting operational metadata from relational graph knowledge.

---

## 1. Relational Database Schema (MySQL)
MySQL manages users, authentication sessions, file metadata, and access roles.

```sql
CREATE TABLE users (
    id VARCHAR(36) PRIMARY KEY,
    username VARCHAR(100) NOT NULL,
    email VARCHAR(255) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    role ENUM('admin', 'engineer', 'manager', 'compliance') DEFAULT 'engineer',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE sessions (
    id VARCHAR(36) PRIMARY KEY,
    user_id VARCHAR(36) NOT NULL,
    refresh_token VARCHAR(512) NOT NULL,
    expires_at TIMESTAMP NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

CREATE TABLE file_metadata (
    id VARCHAR(36) PRIMARY KEY,
    filename VARCHAR(255) NOT NULL,
    mime_type VARCHAR(100) NOT NULL,
    size_bytes INT NOT NULL,
    s3_path VARCHAR(512) NOT NULL, -- Path to original document (e.g. S3 / Local storage)
    uploaded_by VARCHAR(36),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (uploaded_by) REFERENCES users(id) ON DELETE SET NULL
);
```

---

## 2. Knowledge Graph Schema (Neo4j)
Neo4j handles high-traversal relationships between documents, procedures, assets, and operational events.

### Nodes (Labels)
*   `Document`: Represents ingested technical files.
    *   Properties: `id`, `name`, `type` (SOP, Drawing, Manual, IncidentReport), `url`.
*   `Chunk`: Text block derived from documents.
    *   Properties: `id`, `content`, `page_number`, `vector_id` (reference to Qdrant).
*   `Asset`: Represents plant machinery, valves, pipelines, or systems.
    *   Properties: `id`, `name`, `model`, `location`, `installation_date`.
*   `Incident`: Historical operational events or failures.
    *   Properties: `id`, `date`, `description`, `severity`, `downtime_hours`.
*   `ComplianceRule`: Regulatory mandates, environmental laws, or ISO standards.
    *   Properties: `id`, `standard_name`, `clause_number`, `regulation_type`.

### Relationships (Types)
*   `(:Document)-[:HAS_CHUNK]->(:Chunk)`
*   `(:Document)-[:MENTIONS]->(:Asset)`
*   `(:Chunk)-[:REFERENCES_COMPLIANCE]->(:ComplianceRule)`
*   `(:Incident)-[:OCCURRED_ON]->(:Asset)`
*   `(:Asset)-[:MAINTAINED_BY]->(:User)`
*   `(:Asset)-[:LOCATED_IN]->(:Asset)` (Hierarchical physical location, e.g., Valve inside Pump)
*   `(:Asset)-[:REGULATED_BY]->(:ComplianceRule)`
*   `(:Asset)-[:REPAIRED_USING]->(:Document)` (Links assets to repair manuals/SOPs)

### Cypher Traversal Example
Find all technicians who worked on assets regulated by OSHA Standard Section 12:
```cypher
MATCH (c:ComplianceRule {standard_name: "OSHA", clause_number: "12"})<-[:REGULATED_BY]-(a:Asset)<-[:MAINTAINED_BY]-(u:User)
RETURN DISTINCT u.name, a.name
```
