# 🧠 INDUS BRAIN

> **Enterprise AI Knowledge Intelligence Platform powered by Graph RAG**

INDUS BRAIN is an AI-powered industrial knowledge platform that transforms unstructured technical documents into an intelligent, searchable knowledge base. It combines **Vector Search (Qdrant)**, **Knowledge Graphs (Neo4j)**, **Redis Memory**, and **Google Gemini** to provide grounded, explainable answers with source citations and graph-based reasoning.

---

# 🚀 Overview

Industrial organizations manage thousands of SOPs, maintenance manuals, inspection reports, incident logs, and compliance documents. Finding accurate information quickly is difficult, and traditional keyword search often fails to capture relationships between assets, incidents, and procedures.

INDUS BRAIN solves this by building an intelligent knowledge layer that:

* 📄 Ingests technical documents
* ✂️ Segments them into semantic chunks
* 🧩 Generates vector embeddings
* 🕸️ Builds a Knowledge Graph
* 🔍 Performs Hybrid Graph RAG retrieval
* 🤖 Produces grounded AI responses with citations
* 📊 Explains exactly how every answer was generated

---

# ✨ Key Features

## 🔐 Secure Authentication

* JWT Authentication
* Refresh Token Rotation
* Role-Based Access Control (RBAC)
* Session Management
* Secure Password Hashing (bcrypt)

---

## 📚 Intelligent Document Management

* Drag & Drop Upload
* PDF / DOCX / TXT Support
* Automatic Versioning
* Document Lifecycle Management
* Archive Previous Versions
* Active Document Grounding

---

## 🧠 AI Knowledge Pipeline

Every uploaded document follows this pipeline:

```text
Upload Document
        │
        ▼
OCR / Text Extraction
        │
        ▼
Semantic Chunking
        │
        ▼
Embedding Generation
        │
        ▼
Qdrant Vector Database
        │
        ▼
Entity & Relationship Extraction
        │
        ▼
Neo4j Knowledge Graph
        │
        ▼
Graph RAG Retrieval
        │
        ▼
Google Gemini
        │
        ▼
Grounded AI Response
```

---

# 🔎 Graph RAG

Unlike traditional Retrieval-Augmented Generation (RAG), INDUS BRAIN combines:

* Semantic Vector Search
* Knowledge Graph Traversal
* Context Expansion
* LLM Reasoning

This allows the system to answer questions using both semantic similarity and structured relationships.

---

# 💬 Conversational AI

The AI assistant supports:

* Multi-turn conversations
* Redis-powered session memory
* Follow-up question resolution
* Context-aware reasoning
* Source citations
* Confidence explanations

Example:

**User**

> Why did Pump P101 fail?

**AI**

> Root cause analysis indicates that Pump P101 experienced casing leakage due to improper gasket torque during scheduled maintenance.

**User**

> What is its recommended torque specification?

The assistant correctly resolves **"its"** using conversation memory.

---

# 📊 Explainable AI

Every AI response includes:

* Retrieved document chunks
* Supporting citations
* Similarity scores
* Knowledge graph traversal
* Confidence breakdown
* Supporting document count

Developer Mode additionally exposes:

* Prompt context
* Retrieval pipeline
* Traversed graph paths

---

# 🕸️ Interactive Knowledge Graph

The platform includes an interactive SVG-based graph visualizer with:

* Zoom
* Pan
* Node Dragging
* Node Inspector
* Relationship Explorer

Example:

```text
Pump P101
     │
Maintenance Incident
     │
SOP-41
     │
Inspection Report
```

---

# 📈 Knowledge Evolution

Every ingestion updates graph statistics.

Example:

```text
Before Upload

412 Nodes
526 Relationships

↓

Upload

↓

After Upload

437 Nodes
551 Relationships

Added

+25 Nodes
+25 Relationships
```

---

# ⚡ Performance Optimizations

* Redis Conversation Memory
* Redis Query Cache
* Automatic Cache Invalidation
* Active Document Filtering
* Fast Semantic Search
* Optimized Graph Traversals

Repeated AI queries are served from cache when appropriate while ensuring stale results are invalidated after new document ingestion.

---

# 🔍 Search Explorer

Administrators can inspect live platform data.

* MySQL Documents
* Qdrant Chunks
* Neo4j Nodes
* Neo4j Relationships
* Graph Statistics

---

# 🏗️ Tech Stack

## Frontend

* React
* Vite
* Context API
* CSS3
* SVG

## Backend

* Node.js
* Express.js
* JWT
* Multer
* bcrypt

## Databases

* MySQL
* Redis
* Neo4j
* Qdrant

## AI

* Google Gemini
* Graph RAG
* Vector Search
* Semantic Retrieval

---

# 📂 Project Structure

```text
INDUS_BRAIN/

├── backend/
│   ├── src/
│   │   ├── config/
│   │   ├── controllers/
│   │   ├── middleware/
│   │   ├── routes/
│   │   ├── services/
│   │   ├── utils/
│   │   └── server.js
│   │
│   └── uploads/
│
├── frontend/
│   ├── src/
│   │   ├── context/
│   │   ├── assets/
│   │   ├── App.jsx
│   │   ├── App.css
│   │   └── index.css
│
└── README.md
```

---

# 🚀 Getting Started

## Clone Repository

```bash
git clone https://github.com/<username>/INDUS-BRAIN.git

cd INDUS-BRAIN
```

---

## Install Dependencies

### Backend

```bash
cd backend
npm install
```

### Frontend

```bash
cd frontend
npm install
```

---

## Configure Environment

Create a `.env` file in the backend directory.

```env
PORT=5001

MYSQL_HOST=localhost
MYSQL_PORT=3306
MYSQL_USER=root
MYSQL_PASSWORD=your_password
MYSQL_DATABASE=indus_brain

JWT_SECRET=your_secret
JWT_REFRESH_SECRET=your_refresh_secret

REDIS_URL=redis://localhost:6379

QDRANT_URL=http://localhost:6333

NEO4J_URI=bolt://localhost:7687
NEO4J_USERNAME=neo4j
NEO4J_PASSWORD=password

GEMINI_API_KEY=your_api_key
```

---

# ▶️ Run the Project

Backend

```bash
npm run dev
```

Frontend

```bash
npm run dev
```

---

# 🧪 Testing

Run integration tests:

```bash
node backend/src/test_api.js
```

The tests validate:

* Document ingestion
* Vector indexing
* Knowledge graph generation
* Graph RAG retrieval
* Redis memory
* AI reasoning pipeline

---

# 🎯 Use Cases

* Industrial Knowledge Management
* Manufacturing Operations
* Predictive Maintenance
* Compliance & SOP Search
* Root Cause Analysis
* Technical Documentation Search
* Enterprise AI Assistants

---

# 🌟 Future Enhancements

* Multi-user collaboration
* OCR support for scanned PDFs
* Fine-grained document permissions
* Streaming AI responses
* Real-time graph updates
* Document annotation
* Feedback-driven retrieval optimization
* Kubernetes deployment
* CI/CD automation
* Monitoring & observability

---

# 👨‍💻 Authors

Developed as an Enterprise AI Graph RAG platform demonstrating modern AI-powered knowledge management with semantic search, knowledge graphs, explainable AI, and conversational intelligence.

---

# 📄 License

This project is intended for educational, research, and demonstration purposes. Update this section with your preferred license before public release.

---

## ⭐ If you found this project interesting, consider giving it a star!
