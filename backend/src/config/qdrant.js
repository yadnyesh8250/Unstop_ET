import { QdrantClient } from '@qdrant/js-client-rest';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Load .env from workspace root
dotenv.config({ path: path.resolve(__dirname, '../../../.env') });

const qdrantUrl = process.env.QDRANT_URL || 'http://localhost:6333';
const qdrantClient = new QdrantClient({ url: qdrantUrl });

export default qdrantClient;
