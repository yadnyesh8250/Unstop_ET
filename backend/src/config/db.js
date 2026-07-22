import mysql from 'mysql2/promise';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Load .env from workspace root
dotenv.config({ path: path.resolve(__dirname, '../../../.env') });

const connectionUrl = process.env.DATABASE_URL;

if (!connectionUrl) {
  console.error('CRITICAL: DATABASE_URL is not defined in the environment variables.');
  process.exit(1);
}

// Extract clean URL (remove trailing semicolon if present)
const cleanedUrl = connectionUrl.endsWith(';') ? connectionUrl.slice(0, -1) : connectionUrl;

console.log('Connecting to MySQL Database at:', cleanedUrl.replace(/:[^:@/]+@/, ':****@')); // Hide password in logs

const db = mysql.createPool({
  uri: cleanedUrl,
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0,
  enableKeepAlive: true,
  keepAliveInitialDelay: 0
});

// Test connection
try {
  const connection = await db.getConnection();
  console.log('MySQL Database connection established successfully.');
  connection.release();
} catch (err) {
  console.error('MySQL Database connection failed:', err.message);
  process.exit(1);
}

export default db;
