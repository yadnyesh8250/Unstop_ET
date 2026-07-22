import fs from 'fs';
import path from 'path';
import pdfParse from 'pdf-parse';
import { v4 as uuidv4 } from 'uuid';
import db from '../config/db.js';
import qdrantClient from '../config/qdrant.js';
import neo4jDriver from '../config/neo4j.js';
import ai, { GEMINI_MODEL, EMBEDDING_MODEL } from '../config/gemini.js';

// Setup Qdrant collection name
const COLLECTION_NAME = 'indus_chunks';

/**
 * Clean and segment technical document text into chunks.
 */
function chunkText(text, maxLength = 800) {
  const paragraphs = text.split(/\n\s*\n/);
  const chunks = [];
  let currentChunk = '';
  let pageNum = 1;

  for (const para of paragraphs) {
    const trimmed = para.trim();
    if (!trimmed) continue;

    // Detect simple page markers
    const pageMatch = trimmed.match(/page\s*(\d+)/i);
    if (pageMatch) {
      pageNum = parseInt(pageMatch[1], 10);
    }

    if ((currentChunk + trimmed).length > maxLength) {
      if (currentChunk) chunks.push({ content: currentChunk.trim(), page: pageNum });
      currentChunk = trimmed + '\n\n';
    } else {
      currentChunk += trimmed + '\n\n';
    }
  }
  if (currentChunk.trim()) {
    chunks.push({ content: currentChunk.trim(), page: pageNum });
  }
  return chunks;
}

/**
 * Mock entity extraction when GEMINI_API_KEY is missing.
 */
function extractEntitiesMock(text, filename) {
  const nodes = [];
  const edges = [];

  // Parse Pump P101
  if (text.includes('P101') || filename.includes('pump') || filename.includes('incident')) {
    nodes.push({ id: 'P101', name: 'Pump P101', type: 'Asset', properties: { location: 'Plant 3, Sector B', type: 'Centrifugal Water Pump' } });
  }

  // Parse Gasket Leak / Incident
  if (text.includes('leak') || text.includes('failed') || filename.includes('incident')) {
    nodes.push({ id: 'Gasket-Leak', name: 'Gasket Leak Incident', type: 'Incident', properties: { date: '2026-07-22', severity: 'Critical' } });
    edges.push({ source: 'Gasket-Leak', target: 'P101', type: 'OCCURRED_ON' });
  }

  // Parse SOP-41
  if (text.includes('SOP-41') || text.includes('manual') || filename.includes('manual')) {
    nodes.push({ id: 'SOP-41', name: 'SOP-41 Seal Procedure', type: 'SOP', properties: { rev: 'REV-3', torqueLimit: '60 Nm' } });
    edges.push({ source: 'P101', target: 'SOP-41', type: 'REPAIRED_USING' });
  }

  // Parse OSHA / LOTO
  if (text.includes('OSHA') || text.includes('LOTO') || filename.includes('loto') || filename.includes('hot_work')) {
    nodes.push({ id: 'OSHA-1910', name: 'OSHA 1910.147', type: 'ComplianceRule', properties: { standard: 'Lock-Out-Tag-Out' } });
    nodes.push({ id: 'SOP-LOTO-005', name: 'SOP-P3-LOTO-005', type: 'SOP', properties: { scope: 'High-Temperature isolation' } });
    edges.push({ source: 'P101', target: 'OSHA-1910', type: 'REGULATED_BY' });
    edges.push({ source: 'SOP-LOTO-005', target: 'OSHA-1910', type: 'REFERENCES_COMPLIANCE' });
  }

  // Fallback default node
  if (nodes.length === 0) {
    const docId = filename.replace(/[^a-zA-Z0-9]/g, '-');
    nodes.push({ id: docId, name: filename, type: 'Document', properties: { processed: 'Regex parser' } });
  }

  return { nodes, edges };
}

/**
 * Main ingestion service processing files
 */
export async function processDocumentIngestion(documentId, filename, filePath, mimeType) {
  let rawText = '';
  let initialNodes = 0;
  let initialRels = 0;

  const countSession = neo4jDriver.session();
  try {
    const nodeCountRes = await countSession.run('MATCH (n) RETURN count(n) as count');
    initialNodes = nodeCountRes.records[0].get('count').toNumber();
    const relCountRes = await countSession.run('MATCH ()-[r]->() RETURN count(r) as count');
    initialRels = relCountRes.records[0].get('count').toNumber();
  } catch (countErr) {
    console.warn('Initial Neo4j counts bypassed:', countErr.message);
  } finally {
    await countSession.close();
  }

  try {
    // 1. Text Parsing & OCR
    if (mimeType === 'application/pdf') {
      const dataBuffer = fs.readFileSync(filePath);
      const parsedData = await pdfParse(dataBuffer);
      rawText = parsedData.text;
    } else {
      rawText = fs.readFileSync(filePath, 'utf-8');
    }

    if (!rawText.trim()) {
      throw new Error('Document content is empty or unparsable.');
    }

    // 2. Chunking
    const chunks = chunkText(rawText);
    console.log(`Document Ingestion: Segmented ${filename} into ${chunks.length} chunks.`);

    // Check if Qdrant collection exists, if not create it
    try {
      const collections = await qdrantClient.getCollections();
      const exists = collections.collections.some(c => c.name === COLLECTION_NAME);
      if (!exists) {
        await qdrantClient.createCollection(COLLECTION_NAME, {
          vectors: { size: 768, distance: 'Cosine' }
        });
        console.log(`Qdrant Collection "${COLLECTION_NAME}" created.`);
      }
    } catch (qdrantErr) {
      console.warn('Qdrant collection check failed:', qdrantErr.message);
    }

    const hasApiKey = process.env.GEMINI_API_KEY && process.env.GEMINI_API_KEY !== 'MOCK_KEY_IF_ABSENT';
    const neo4jSession = neo4jDriver.session();

    // Ingest Chunks and Vectors
    for (let i = 0; i < chunks.length; i++) {
      const chunk = chunks[i];
      const chunkId = uuidv4();
      
      let vector = Array(768).fill(0).map(() => Math.random() - 0.5); // Default mock vector

      if (hasApiKey) {
        try {
          const embedRes = await ai.models.embedContent({
            model: EMBEDDING_MODEL,
            contents: chunk.content
          });
          if (embedRes.embedding && embedRes.embedding.values) {
            vector = embedRes.embedding.values;
          }
        } catch (embedErr) {
          console.error(`Gemini Embedding error on chunk ${i}:`, embedErr.message);
        }
      }

      // Upsert to Qdrant
      try {
        await qdrantClient.upsert(COLLECTION_NAME, {
          wait: true,
          points: [
            {
              id: chunkId,
              vector: vector,
              payload: {
                document_id: documentId,
                filename,
                content: chunk.content,
                page_number: chunk.page,
                index: i
              }
            }
          ]
        });
      } catch (qdrantUpsertErr) {
        console.warn('Qdrant upload bypassed:', qdrantUpsertErr.message);
      }

      // Ingest Chunks into Neo4j
      try {
        await neo4jSession.run(
          `MERGE (d:Document {id: $docId})
           SET d.name = $filename, d.url = $docId
           CREATE (c:Chunk {id: $chunkId, content: $content, page_number: $page, vector_id: $chunkId})
           CREATE (d)-[:HAS_CHUNK]->(c)`,
          {
            docId: documentId,
            filename,
            chunkId,
            content: chunk.content,
            page: chunk.page
          }
        );
      } catch (neoErr) {
        console.warn('Neo4j chunk write bypassed:', neoErr.message);
      }
    }

    // 3. Entity & Relationship Extraction
    let entities = { nodes: [], edges: [] };

    if (hasApiKey) {
      try {
        // Query Gemini for structured Graph Extraction
        const extractionPrompt = `Analyze the following text from an industrial document and extract nodes and directed relationships for a knowledge graph.
Text:
"""
${rawText.slice(0, 4000)}
"""

Extract the following node types if present:
- Asset (e.g. pumps, compressors, valves)
- Incident (e.g. failures, leaks, alarms)
- SOP (procedures, work logs, manuals)
- ComplianceRule (OSHA standards, ISO rules)

Output JSON conforming exactly to this schema:
{
  "nodes": [
    { "id": "unique-slug-id", "name": "Human Readable Name", "type": "Asset|Incident|SOP|ComplianceRule", "properties": {} }
  ],
  "edges": [
    { "source": "source-node-id", "target": "target-node-id", "type": "MAINTAINED_BY|REGULATED_BY|OCCURRED_ON|REPAIRED_USING|REFERENCES_COMPLIANCE" }
  ]
}`;

        const extractRes = await ai.models.generateContent({
          model: GEMINI_MODEL,
          contents: extractionPrompt,
          config: {
            responseMimeType: 'application/json'
          }
        });

        const textResponse = extractRes.text || extractRes.candidates?.[0]?.content?.parts?.[0]?.text;
        if (textResponse) {
          entities = JSON.parse(textResponse);
        }
      } catch (extractErr) {
        console.error('LLM Entity Extraction failed. Falling back to regex parser:', extractErr.message);
        entities = extractEntitiesMock(rawText, filename);
      }
    } else {
      console.log('No GEMINI_API_KEY active. Using regex entity extractor fallback.');
      entities = extractEntitiesMock(rawText, filename);
    }

    // Write nodes and edges into Neo4j
    try {
      // Create Document Node
      await neo4jSession.run(
        'MERGE (d:Document {id: $id}) SET d.name = $name',
        { id: documentId, name: filename }
      );

      // Create Nodes
      for (const node of entities.nodes) {
        await neo4jSession.run(
          `CALL apoc.cypher.run("MERGE (n:" + $type + " {id: $id}) SET n.name = $name, n.properties = $props", {id: $id, name: $name, props: $props}) YIELD value RETURN value`,
          {
            id: node.id,
            name: node.name,
            type: node.type,
            props: JSON.stringify(node.properties || {})
          }
        ).catch(async () => {
          // Standard cypher fallback if APOC is not installed
          await neo4jSession.run(
            `MERGE (n:Asset {id: $id})
             SET n.name = $name, n.properties = $props, n.nodeType = $type`,
            { id: node.id, name: node.name, props: JSON.stringify(node.properties || {}), type: node.type }
          );
        });

        // Link Document to the nodes it mentions
        await neo4jSession.run(
          `MATCH (d:Document {id: $docId}), (n) 
           WHERE n.id = $nodeId 
           MERGE (d)-[:MENTIONS]->(n)`,
          { docId: documentId, nodeId: node.id }
        );
      }

      // Create Edges
      for (const edge of entities.edges) {
        await neo4jSession.run(
          `MATCH (a), (b)
           WHERE a.id = $source AND b.id = $target
           CALL apoc.cypher.run("MERGE (a)-[r:" + $type + "]->(b)", {a: a, b: b}) YIELD value RETURN value`,
          {
            source: edge.source,
            target: edge.target,
            type: edge.type
          }
        ).catch(async () => {
          // Fallback relation creation
          await neo4jSession.run(
            `MATCH (a), (b) WHERE a.id = $source AND b.id = $target
             MERGE (a)-[r:ASSOCIATED_WITH]->(b)`,
            { source: edge.source, target: edge.target }
          );
        });
      }
      
      console.log(`Document Ingestion: Saved ${entities.nodes.length} nodes & ${entities.edges.length} edges in Neo4j.`);
    } catch (neoGraphErr) {
      console.warn('Neo4j graph write bypassed:', neoGraphErr.message);
    } finally {
      await neo4jSession.close();
    }

    // Calculate Graph Evolution deltas
    let nodesAdded = 0;
    let relationsAdded = 0;
    const endSession = neo4jDriver.session();
    try {
      const nodeCountRes = await endSession.run('MATCH (n) RETURN count(n) as count');
      const finalNodes = nodeCountRes.records[0].get('count').toNumber();
      const relCountRes = await endSession.run('MATCH ()-[r]->() RETURN count(r) as count');
      const finalRels = relCountRes.records[0].get('count').toNumber();
      
      nodesAdded = Math.max(0, finalNodes - initialNodes);
      relationsAdded = Math.max(0, finalRels - initialRels);

      console.log(`Graph Evolution: Ingestion registered +${nodesAdded} nodes and +${relationsAdded} relations.`);
      
      // Update MySQL database metadata
      await db.query(
        'UPDATE file_metadata SET nodes_added = ?, relations_added = ? WHERE id = ?',
        [nodesAdded, relationsAdded, documentId]
      );
    } catch (endCountErr) {
      console.warn('Final Neo4j counts / MySQL update bypassed:', endCountErr.message);
    } finally {
      await endSession.close();
    }

    console.log(`✔ Document Ingestion Complete for: ${filename}`);
  } catch (error) {
    console.error(`Ingestion Pipeline Failure on ${filename}:`, error);
    throw error;
  }
}
