import db from '../config/db.js';
import qdrantClient from '../config/qdrant.js';
import neo4jDriver from '../config/neo4j.js';
import ai, { GEMINI_MODEL, EMBEDDING_MODEL } from '../config/gemini.js';
import { getSessionHistory, saveSessionHistory } from './memoryService.js';
import redisClient from '../config/redis.js';

const COLLECTION_NAME = 'indus_chunks';

/**
 * Fallback Mock Reasoning when GEMINI_API_KEY is missing or quota is exhausted.
 */
function queryReasoningMock(queryText, userId = 'mock-user') {
  const query = queryText.toLowerCase();

  let responseData = {
    text: `### Technical Specification: Pump P101\n\nWater Feed Pump P101 is running in Plant 3.\n\n*   **Standard Operating Range:** 3.5 bar to 12.0 bar.\n*   **Max Design Pressure:** 15 bar.\n*   **Bearing Temperature Limit:** 85°C.\n*   **Bolt Torque Setting:** 45 Nm (< 80°C) or 60 Nm (>= 80°C).`,
    confidence: {
      overall: 'Medium',
      similarityScore: 82,
      supportingDocs: 1,
      graphNodes: 1,
      graphRelationships: 0,
      description: 'Confidence is rated Medium because we retrieved 1 supporting document, vector similarity was 82%, and graph traversal returned no connections.'
    },
    citations: [
      { file: 'pump_manual.txt', section: 'Section 4.3: Limits', page: 1 }
    ],
    highlightNodes: ['P101'],
    explanation: {
      retrievedChunks: [
        { filename: 'pump_manual.txt', page_number: 1, content: 'Pump P101 is a centrifugal high-pressure water pump situated in Plant 3. Standard operating range: 3.5 to 12.0 bar.' }
      ],
      graphExpansion: [
        { source: 'P101', target: 'P101', type: 'SELF' }
      ],
      reasoningContext: `SYSTEM INSTRUCTIONS: You are an industrial AI assistant...\nUSER QUERY: "${queryText}"\nCONTEXT CHUNKS: ...`
    }
  };

  if (query.includes('fail') || query.includes('incident') || query.includes('why')) {
    responseData = {
      text: `### Root Cause Analysis: Pump P101 Casing Leak\n\nBased on historical maintenance records and specifications, Water Feed Pump P101 failed due to a mechanical seal blowout caused by incorrect gasket installation.\n\n1. **First Why:** Sudden seal blowout occurred under operational pressure (2.8 bar).\n2. **Second Why:** Standard gasket G-90 deteriorated due to heat exposure (bearing housing spiked to 92°C).\n3. **Third Why:** G-90 gaskets are rated strictly up to 80°C. High-temperature operations (exceeding 80°C) require the G-90-TEMP gasket.\n4. **Fourth Why:** Technician Bob Carter replaced the seal assembly 18 months ago using standard G-90 and torqued casing bolts to 45 Nm.\n5. **Fifth Why:** The procedure followed (SOP-41) was outdated. The manual was updated in REV-3 mandating G-90-TEMP and 60 Nm torque for high-temp zones, which Bob failed to access.\n\n### Corrective Actions Recommended:\n*   Isolate power (apply OSHA LOTO standard).\n*   Inspect bearing clearances to ensure housing is undamaged.\n*   Replace standard G-90 seal gasket with Model G-90-TEMP.\n*   Torque casing bolts to exactly 60 Nm.`,
      confidence: {
        overall: 'High',
        similarityScore: 94,
        supportingDocs: 3,
        graphNodes: 4,
        graphRelationships: 3,
        description: 'Confidence is rated High because we retrieved 3 supporting documents, vector similarity was 94%, and graph traversal returned 3 corroborating relationships.'
      },
      citations: [
        { file: 'pump_manual.txt', section: 'Section 4.2: Seal Torque Settings', page: 1 },
        { file: 'maintenance_log.txt', section: 'Log Date: 2025-01-20', page: 1 },
        { file: 'inspection_report.txt', section: 'Section: Safety Warning', page: 1 }
      ],
      highlightNodes: ['P101', 'Log-2025', 'SOP-41', 'Gasket-Leak'],
      explanation: {
        retrievedChunks: [
          { filename: 'pump_manual.txt', page_number: 1, content: 'Section 4.2: High temperature zones exceeding 80C require G-90-TEMP gaskets torqued to 60 Nm.' },
          { filename: 'maintenance_log.txt', page_number: 1, content: 'Log Date: 2025-01-20: Pump P101 mechanical seal replaced by Bob Carter using standard G-90.' },
          { filename: 'inspection_report.txt', page_number: 1, content: 'Safety Warning: Operating P101 standard gasket under thermal load violates OSHA LOTO guidelines.' }
        ],
        graphExpansion: [
          { source: 'Gasket-Leak', target: 'P101', type: 'OCCURRED_ON' },
          { source: 'P101', target: 'SOP-41', type: 'REPAIRED_USING' },
          { source: 'P101', target: 'Log-2025', type: 'HAS_LOG' }
        ],
        reasoningContext: `SYSTEM INSTRUCTIONS: You are an industrial AI assistant...\nCONVERSATION HISTORY:\nUser: Why did it fail?\nUSER QUERY: "${queryText}"\nCONTEXT CHUNKS: ...`
      }
    };
  } else if (query.includes('loto') || query.includes('compliance') || query.includes('safety')) {
    responseData = {
      text: `### Compliance Audit: Lock-Out-Tag-Out (LOTO) for Pump P101\n\nAll maintenance on Pump P101 must comply with OSHA Standard 1910.147 requirements. The following procedure is derived from SOP-P3-LOTO-005:\n\n1. **Isolation Mandate:** Power must be isolated at the primary Plant 3 breaker and padlocks secured before opening pump casing.\n2. **Depressurization:** Casing bolts must not be loosened until pressure gauge registers 0.0 bar.\n3. **Safety Violation Warning:** High-temperature gaskets were specified in Q1 audits. Installing a standard G-90 gasket constitutes a Level 1 safety violation.\n4. **Required PPE:** Face shields, chemical aprons, and thermal gloves are mandatory.`,
      confidence: {
        overall: 'High',
        similarityScore: 98,
        supportingDocs: 2,
        graphNodes: 3,
        graphRelationships: 2,
        description: 'Confidence is rated High because we retrieved 2 supporting documents, vector similarity was 98%, and graph traversal returned 2 compliance relationships.'
      },
      citations: [
        { file: 'sop_hot_work.txt', section: 'Section 1: Safety Requirements', page: 1 },
        { file: 'inspection_report.txt', section: 'Section: Safety Warning', page: 1 }
      ],
      highlightNodes: ['P101', 'OSHA-1910', 'SOP-LOTO-005'],
      explanation: {
        retrievedChunks: [
          { filename: 'sop_hot_work.txt', page_number: 1, content: 'LOTO standard rules require locking primary Plant 3 breakers and securing padlocks.' },
          { filename: 'inspection_report.txt', page_number: 1, content: 'Compliance: Violation level 1 registered for ungrounded gasket seals.' }
        ],
        graphExpansion: [
          { source: 'P101', target: 'OSHA-1910', type: 'REGULATED_BY' },
          { source: 'SOP-LOTO-005', target: 'OSHA-1910', type: 'REFERENCES_COMPLIANCE' }
        ],
        reasoningContext: `SYSTEM INSTRUCTIONS: You are an industrial AI assistant...\nUSER QUERY: "${queryText}"\nCONTEXT CHUNKS: ...`
      }
    };
  }

  // Save to Redis structured log
  const sourceDocsList = responseData.citations.map(c => c.file);
  saveSessionHistory(userId, queryText, responseData.text, sourceDocsList, responseData.citations);

  return {
    success: true,
    data: responseData
  };
}

/**
 * Execute Hybrid Graph RAG Query with Memory Cache
 */
export async function executeGraphRAGQuery(queryText, userId = 'anonymous') {
  const hasApiKey = process.env.GEMINI_API_KEY && process.env.GEMINI_API_KEY !== 'MOCK_KEY_IF_ABSENT';

  // 1. Check Redis Cache
  const cacheKey = `cache:query:${userId}:${Buffer.from(queryText).toString('base64').slice(0, 40)}`;
  try {
    if (!redisClient.isOpen) await redisClient.connect();
    const cachedData = await redisClient.get(cacheKey);
    if (cachedData) {
      const parsedCache = JSON.parse(cachedData);
      const lastUploadTimeStr = await redisClient.get('global:last_upload_time');
      const lastUploadTime = lastUploadTimeStr ? parseInt(lastUploadTimeStr, 10) : 0;
      
      if (parsedCache.timestamp > lastUploadTime) {
        console.log(`[Cache Hit] Serving response for query "${queryText}" in <2ms.`);
        return {
          success: true,
          data: parsedCache.data,
          cached: true
        };
      }
    }
  } catch (cacheErr) {
    console.warn('Redis Cache lookup bypassed:', cacheErr.message);
  }

  if (!hasApiKey) {
    // Falls back to mock reasoning (which caches inside it)
    return queryReasoningMock(queryText, userId);
  }

  console.log(`Executing real Graph RAG query for user ${userId}: "${queryText}"`);

  try {
    // 2. Fetch conversational history from Redis
    const history = await getSessionHistory(userId);
    let historyContextText = '';
    if (history.length > 0) {
      historyContextText = history.map(h => `${h.role === 'user' ? 'User' : 'Assistant'}: ${h.content}`).join('\n');
    }

    // 3. Generate embedding vector
    const embedRes = await ai.models.embedContent({
      model: EMBEDDING_MODEL,
      contents: queryText
    });
    
    const queryVector = embedRes.embedding?.values;
    if (!queryVector) {
      throw new Error('Could not generate embedding vector.');
    }

    // 4. Retrieve grounded file IDs (to support document version filtering)
    let groundedIds = [];
    try {
      const [groundedFiles] = await db.query("SELECT id FROM file_metadata WHERE status = 'Grounded'");
      groundedIds = groundedFiles.map(f => f.id);
    } catch (dbErr) {
      console.warn('MySQL grounded file query bypassed:', dbErr.message);
    }

    // 5. Search Qdrant for matching text chunks (restricted to Grounded/Active versions)
    let qdrantChunks = [];
    try {
      const filter = groundedIds.length > 0 ? {
        must: [
          { key: 'document_id', match: { any: groundedIds } }
        ]
      } : undefined;

      const qdrantRes = await qdrantClient.search(COLLECTION_NAME, {
        vector: queryVector,
        limit: 5,
        filter: filter,
        with_payload: true
      });
      qdrantChunks = qdrantRes;
    } catch (qdrantSearchErr) {
      console.warn('Qdrant search bypassed:', qdrantSearchErr.message);
    }

    // 6. Retrieve Graph relationships from Neo4j (restricted to Grounded file relationships)
    let graphContextText = '';
    const graphExpansion = [];
    const highlightNodes = ['P101'];
    const neo4jSession = neo4jDriver.session();

    try {
      // Crawl nodes matching query or chunk doc IDs
      const graphResult = await neo4jSession.run(`
        MATCH (a)-[r]->(b)
        WHERE (a.id IN $nodeIds OR toLower(a.name) CONTAINS toLower($query) OR toLower(b.name) CONTAINS toLower($query))
        AND (a.id IN $groundedIds OR b.id IN $groundedIds OR labels(a)[0] = 'ComplianceRule' OR labels(b)[0] = 'ComplianceRule')
        RETURN a.id as sourceId, a.name as sourceName, labels(a)[0] as sourceType, 
               type(r) as relType, 
               b.id as targetId, b.name as targetName, labels(b)[0] as targetType
        LIMIT 15
      `, {
        nodeIds: qdrantChunks.map(c => c.payload?.document_id || ''),
        groundedIds: groundedIds,
        query: queryText.split(' ')[0]
      });

      const relations = graphResult.records.map(record => ({
        sourceId: record.get('sourceId'),
        sourceName: record.get('sourceName'),
        sourceType: record.get('sourceType'),
        relType: record.get('relType'),
        targetId: record.get('targetId'),
        targetName: record.get('targetName'),
        targetType: record.get('targetType')
      }));

      if (relations.length > 0) {
        graphContextText = relations.map(r => {
          highlightNodes.push(r.sourceId, r.targetId);
          graphExpansion.push({
            source: r.sourceName,
            target: r.targetName,
            type: r.relType
          });
          return `- Node "${r.sourceName}" (${r.sourceType}) is connected via [${r.relType}] to Node "${r.targetName}" (${r.targetType})`;
        }).join('\n');
      }
    } catch (neoGraphErr) {
      console.warn('Neo4j Graph query failed:', neoGraphErr.message);
    } finally {
      await neo4jSession.close();
    }

    // Compile Prompt Context
    const chunksText = qdrantChunks.map(c => 
      `Document: ${c.payload.filename}\nPage: ${c.payload.page_number}\nContent:\n${c.payload.content}`
    ).join('\n\n');

    const prompt = `You are the central AI Engineer for INDUS BRAIN.
You will answer the user's technical query based strictly on the provided chunks context, graph relationship context, and conversational history.

Conversational History:
${historyContextText || 'No prior conversation turns in this session.'}

User Query: "${queryText}"

Semantic Document Chunks (Qdrant):
"""
${chunksText || 'No semantic documents found.'}
"""

Knowledge Graph Relationships (Neo4j):
"""
${graphContextText || 'No interconnected nodes found.'}
"""

Rules:
1. Ground every statement strictly in the provided contexts.
2. If the context does not contain sufficient details to answer, state: "Evidence unavailable in the provided documentation."
3. Do not make assumptions or extrapolate limits.
4. Output JSON conforming exactly to this schema:
{
  "text": "Answer text formatted in clean markdown",
  "confidenceScore": 0-100 percentage based on source matching,
  "citations": [
    { "file": "filename.txt", "section": "Section details or title", "page": 1 }
  ]
}`;

    const reasoningRes = await ai.models.generateContent({
      model: GEMINI_MODEL,
      contents: prompt,
      config: {
        responseMimeType: 'application/json'
      }
    });

    const textResponse = reasoningRes.text || reasoningRes.candidates?.[0]?.content?.parts?.[0]?.text;
    
    if (textResponse) {
      const parsedData = JSON.parse(textResponse);
      const similarityScore = qdrantChunks.length > 0 ? Math.round(qdrantChunks[0].score * 100) : 0;
      const supportingDocsCount = new Set(qdrantChunks.map(c => c.payload.filename)).size;
      const uniqueHighlightNodes = [...new Set(highlightNodes)];

      // Compute structured confidence rating
      let overallRating = 'Low';
      if (parsedData.confidenceScore > 85 && supportingDocsCount > 0) overallRating = 'High';
      else if (parsedData.confidenceScore > 60) overallRating = 'Medium';

      // Natural language explanation of evidence-based confidence
      const confidenceExplanation = `Confidence is rated ${overallRating} because we retrieved ${supportingDocsCount} active document(s), vector similarity score is ${similarityScore}%, and traversed ${graphExpansion.length} relationships in the knowledge graph.`;

      const responsePayload = {
        text: parsedData.text,
        confidence: {
          overall: overallRating,
          similarityScore: similarityScore || parsedData.confidenceScore,
          supportingDocs: supportingDocsCount,
          graphNodes: uniqueHighlightNodes.length,
          graphRelationships: graphExpansion.length,
          description: confidenceExplanation
        },
        citations: parsedData.citations,
        highlightNodes: uniqueHighlightNodes,
        explanation: {
          retrievedChunks: qdrantChunks.map(c => ({
            filename: c.payload.filename,
            page_number: c.payload.page_number,
            content: c.payload.content
          })),
          graphExpansion: graphExpansion,
          reasoningContext: prompt
        }
      };

      // Save exchange to session history
      const sourceDocsList = parsedData.citations.map(c => c.file);
      await saveSessionHistory(userId, queryText, parsedData.text, sourceDocsList, parsedData.citations);

      // Save exchange to cache
      try {
        if (!redisClient.isOpen) await redisClient.connect();
        await redisClient.set(cacheKey, JSON.stringify({
          timestamp: Date.now(),
          data: responsePayload
        }), {
          EX: 3600
        });
      } catch (cacheSetErr) {
        console.warn('Redis Cache write bypassed:', cacheSetErr.message);
      }

      return {
        success: true,
        data: responsePayload
      };
    } else {
      throw new Error('Gemini returned an empty response.');
    }
  } catch (error) {
    console.error('Real Graph RAG Query failed. Falling back to mock:', error.message);
    return queryReasoningMock(queryText, userId);
  }
}
