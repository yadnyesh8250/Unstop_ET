import db from './config/db.js';
import { processDocumentIngestion } from './services/ingestionService.js';
import { executeGraphRAGQuery } from './services/reasoningService.js';
import neo4jDriver from './config/neo4j.js';
import qdrantClient from './config/qdrant.js';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function runTest() {
  console.log('--- Starting API Core Service Tests ---');

  // Test 1: Ingestion
  try {
    const documentId = 'test-doc-123';
    const filename = 'pump_manual.txt';
    const filePath = path.resolve(__dirname, '../../demo/pump_manual.txt');
    const mimeType = 'text/plain';

    console.log(`[Test 1] Testing Ingestion Pipeline on ${filename}...`);
    await processDocumentIngestion(documentId, filename, filePath, mimeType);
    console.log('✓ Ingestion Test Passed.');
  } catch (err) {
    console.error('✗ Ingestion Test Failed:', err.message);
  }

  // Test 2: Graph RAG Query
  try {
    console.log('[Test 2] Testing Graph RAG Query...');
    const result = await executeGraphRAGQuery('Why did Pump P101 fail last month?');
    console.log('Reasoning response:', result.data.text);
    console.log('Citations:', result.data.citations);
    console.log('Nodes to highlight:', result.data.highlightNodes);
    console.log('✓ Graph RAG Query Test Passed.');
  } catch (err) {
    console.error('✗ Graph RAG Query Test Failed:', err.message);
  }

  // Close drivers
  await neo4jDriver.close();
  console.log('--- Tests Completed ---');
  process.exit(0);
}

runTest();
