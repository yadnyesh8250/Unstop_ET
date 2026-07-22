import neo4j from 'neo4j-driver';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Load .env from workspace root
dotenv.config({ path: path.resolve(__dirname, '../../../.env') });

const neo4jUri = process.env.NEO4J_URI || 'bolt://localhost:7687';
const neo4jUser = process.env.NEO4J_USER || 'neo4j';
const neo4jPassword = process.env.NEO4J_PASSWORD || 'password';

console.log(`Connecting to Neo4j database at: ${neo4jUri}`);

const driver = neo4j.driver(
  neo4jUri,
  neo4j.auth.basic(neo4jUser, neo4jPassword),
  {
    maxConnectionPoolSize: 10,
    connectionTimeout: 10000 // 10 seconds
  }
);

// Verify Neo4j connectivity
try {
  await driver.verifyConnectivity();
  console.log('Neo4j Graph Database connection verified successfully.');
} catch (error) {
  console.warn('Neo4j connection warning:', error.message);
  console.warn('Note: Ensure Neo4j service is running and authentication details are configured.');
}

export default driver;
export async function closeNeo4j() {
  await driver.close();
}
