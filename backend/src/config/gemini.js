import { GoogleGenAI } from '@google/genai';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Load .env from workspace root
dotenv.config({ path: path.resolve(__dirname, '../../../.env') });

const apiKey = process.env.GEMINI_API_KEY;

if (!apiKey) {
  console.warn('WARNING: GEMINI_API_KEY is missing in your environment configuration. AI features will require this key to be active.');
}

const ai = new GoogleGenAI({ apiKey: apiKey || 'MOCK_KEY_IF_ABSENT' });

export default ai;
export const GEMINI_MODEL = 'gemini-2.0-flash';
export const EMBEDDING_MODEL = 'text-embedding-004';
